from fastapi.testclient import TestClient


def test_hosted_zones_crud_and_defaults(auth_client: TestClient) -> None:
    """Verify create, read, update, duplicate names, and delete lifecycle."""
    create_pub = auth_client.post(
        "/api/hosted-zones",
        json={
            "name": "MyDomain.COM",
            "zone_type": "PUBLIC",
            "description": "Production public zone",
        },
    )
    assert create_pub.status_code == 201
    zone = create_pub.json()
    assert zone["id"].startswith("Z0")
    assert len(zone["id"]) == 21
    assert zone["name"] == "mydomain.com."
    assert zone["zone_type"] == "PUBLIC"
    assert zone["record_count"] == 2
    assert len(zone["name_servers"]) == 4

    # Duplicate domain name must be allowed like Route 53
    create_dup = auth_client.post(
        "/api/hosted-zones",
        json={"name": "mydomain.com", "zone_type": "PUBLIC", "description": "Second zone"},
    )
    assert create_dup.status_code == 201
    dup_zone = create_dup.json()
    assert dup_zone["id"] != zone["id"]
    assert dup_zone["caller_reference"] != zone["caller_reference"]

    # Private hosted zone defaults
    create_priv = auth_client.post(
        "/api/hosted-zones",
        json={"name": "internal.corp", "zone_type": "PRIVATE"},
    )
    assert create_priv.status_code == 201
    priv_zone = create_priv.json()
    assert priv_zone["vpc_id"].startswith("vpc-")
    assert priv_zone["record_count"] == 2

    # Verify auto-generated NS and SOA system records
    records_res = auth_client.get(f"/api/hosted-zones/{zone['id']}/records")
    assert records_res.status_code == 200
    records = records_res.json()["items"]
    assert {r["record_type"] for r in records} == {"NS", "SOA"}
    assert all(r["is_system_record"] is True for r in records)

    # PATCH allows description only
    patch_ok = auth_client.patch(
        f"/api/hosted-zones/{zone['id']}",
        json={"description": "Updated description"},
    )
    assert patch_ok.status_code == 200
    assert patch_ok.json()["description"] == "Updated description"

    patch_forbidden_field = auth_client.patch(
        f"/api/hosted-zones/{zone['id']}",
        json={"name": "hacked.com"},
    )
    assert patch_forbidden_field.status_code == 422

    # Empty zone (only default NS/SOA) can be deleted
    del_ok = auth_client.delete(f"/api/hosted-zones/{dup_zone['id']}")
    assert del_ok.status_code == 204
    assert auth_client.get(f"/api/hosted-zones/{dup_zone['id']}").status_code == 404


def test_hosted_zone_validation_and_non_empty_deletion_restriction(
    auth_client: TestClient,
) -> None:
    """Verify domain validation and Route 53 non-empty hosted zone deletion blocking."""
    bad_domain = auth_client.post(
        "/api/hosted-zones",
        json={"name": "invalid_domain", "zone_type": "PUBLIC"},
    )
    assert bad_domain.status_code == 422

    bad_vpc = auth_client.post(
        "/api/hosted-zones",
        json={"name": "good.com", "zone_type": "PUBLIC", "vpc_id": "vpc-123"},
    )
    assert bad_vpc.status_code == 422

    zone_id = auth_client.post(
        "/api/hosted-zones",
        json={"name": "protected.org", "zone_type": "PUBLIC"},
    ).json()["id"]

    rec = auth_client.post(
        f"/api/hosted-zones/{zone_id}/records",
        json={"name": "api", "record_type": "A", "values": ["1.2.3.4"], "ttl": 300},
    )
    assert rec.status_code == 201
    record_id = rec.json()["id"]

    # Deleting non-empty zone must fail with 409
    del_blocked = auth_client.delete(f"/api/hosted-zones/{zone_id}")
    assert del_blocked.status_code == 409
    assert del_blocked.json()["code"] == "HOSTED_ZONE_NOT_EMPTY"

    # Delete custom record, then zone deletion succeeds
    assert auth_client.delete(f"/api/hosted-zones/{zone_id}/records/{record_id}").status_code == 204
    assert auth_client.delete(f"/api/hosted-zones/{zone_id}").status_code == 204


def test_hosted_zone_search_filter_sort_pagination_and_isolation(
    auth_client: TestClient, other_auth_client: TestClient
) -> None:
    """Verify server-side search, filtering, sorting, pagination, and multi-user isolation."""
    for idx, ztype in enumerate(["PUBLIC", "PRIVATE", "PUBLIC", "PUBLIC"]):
        res = auth_client.post(
            "/api/hosted-zones",
            json={
                "name": f"zone{idx}.example.net",
                "zone_type": ztype,
                "description": f"Note {idx}",
            },
        )
        assert res.status_code == 201
        if idx == 0:
            z0_id = res.json()["id"]

    # Pagination
    page1 = auth_client.get("/api/hosted-zones?page=1&page_size=2&sort_by=name&sort_order=asc")
    assert page1.status_code == 200
    body1 = page1.json()
    assert body1["total"] == 4
    assert body1["total_pages"] == 2
    assert len(body1["items"]) == 2
    assert body1["items"][0]["name"] == "zone0.example.net."

    # Filter & search
    priv = auth_client.get("/api/hosted-zones?zone_type=PRIVATE")
    assert priv.status_code == 200
    assert priv.json()["total"] == 1
    assert priv.json()["items"][0]["name"] == "zone1.example.net."

    search = auth_client.get("/api/hosted-zones?search=zone2")
    assert search.status_code == 200
    assert search.json()["total"] == 1

    # Other user cannot list, view, update, or delete Alice's zones
    other_list = other_auth_client.get("/api/hosted-zones")
    assert other_list.status_code == 200
    assert other_list.json()["total"] == 0

    assert other_auth_client.get(f"/api/hosted-zones/{z0_id}").status_code == 403
    assert (
        other_auth_client.patch(
            f"/api/hosted-zones/{z0_id}", json={"description": "nope"}
        ).status_code
        == 403
    )
    assert other_auth_client.delete(f"/api/hosted-zones/{z0_id}").status_code == 403
