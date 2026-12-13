from fastapi.testclient import TestClient


def _create_zone(client: TestClient, name: str = "records-test.com") -> str:
    res = client.post(
        "/api/hosted-zones",
        json={"name": name, "zone_type": "PUBLIC"},
    )
    assert res.status_code == 201
    return res.json()["id"]


def test_dns_records_crud_all_supported_types(auth_client: TestClient) -> None:
    """Verify CRUD across A, AAAA, CNAME, TXT, MX, NS, PTR, SRV, CAA, and Alias."""
    zone_id = _create_zone(auth_client)

    samples = [
        {"name": "@", "record_type": "A", "values": ["192.0.2.1", "192.0.2.2"], "ttl": 300},
        {"name": "@", "record_type": "AAAA", "values": ["2001:db8::1"], "ttl": 300},
        {"name": "www", "record_type": "CNAME", "values": ["records-test.com."], "ttl": 300},
        {"name": "_dmarc", "record_type": "TXT", "values": ['"v=DMARC1; p=none"'], "ttl": 3600},
        {"name": "@", "record_type": "MX", "values": ["10 mail.records-test.com."], "ttl": 3600},
        {"name": "sub", "record_type": "NS", "values": ["ns1.external.net."], "ttl": 172800},
        {"name": "1.2.0.192", "record_type": "PTR", "values": ["host.records-test.com."], "ttl": 300},
        {"name": "_sip._tcp", "record_type": "SRV", "values": ["10 5 5060 sip.records-test.com."], "ttl": 300},
        {"name": "@", "record_type": "CAA", "values": ['0 issue "amazon.com"'], "ttl": 3600},
        {
            "name": "cdn",
            "record_type": "A",
            "is_alias": True,
            "ttl": None,
            "alias_target": {
                "hosted_zone_id": "Z2FDTNDATAQYW2",
                "dns_name": "d111.cloudfront.net.",
                "evaluate_target_health": False,
            },
        },
    ]

    created_ids: list[str] = []
    for payload in samples:
        res = auth_client.post(f"/api/hosted-zones/{zone_id}/records", json=payload)
        assert res.status_code == 201, f"Failed for {payload['record_type']}: {res.text}"
        created_ids.append(res.json()["id"])
        if payload.get("is_alias"):
            assert res.json()["ttl"] is None

    # Read & Update A record
    a_id = created_ids[0]
    get_res = auth_client.get(f"/api/hosted-zones/{zone_id}/records/{a_id}")
    assert get_res.status_code == 200
    assert get_res.json()["values"] == ["192.0.2.1", "192.0.2.2"]

    patch_res = auth_client.patch(
        f"/api/hosted-zones/{zone_id}/records/{a_id}",
        json={"values": ["192.0.2.99"], "ttl": 60},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["values"] == ["192.0.2.99"]
    assert patch_res.json()["ttl"] == 60

    # Pagination & Filtering
    filtered = auth_client.get(f"/api/hosted-zones/{zone_id}/records?record_type=MX")
    assert filtered.status_code == 200
    assert filtered.json()["total"] == 1

    paged = auth_client.get(f"/api/hosted-zones/{zone_id}/records?page=2&page_size=5")
    assert paged.status_code == 200
    assert paged.json()["total"] == 12  # 2 system + 10 created
    assert paged.json()["total_pages"] == 3

    # Delete user record
    del_res = auth_client.delete(f"/api/hosted-zones/{zone_id}/records/{a_id}")
    assert del_res.status_code == 204


def test_dns_record_validations_conflicts_and_system_protection(
    auth_client: TestClient, other_auth_client: TestClient
) -> None:
    """Verify type validations, duplicate/CNAME conflict detection, system record protection, and isolation."""
    zone_id = _create_zone(auth_client, "rules.io")

    # Manual SOA creation blocked
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "@", "record_type": "SOA", "values": ["a b 1 2 3 4 5"], "ttl": 60},
        ).status_code
        == 422
    )

    # Invalid IPv4 / IPv6 / MX / SRV / CAA / TTL
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "badip", "record_type": "A", "values": ["999.0.0.1"], "ttl": 60},
        ).status_code
        == 422
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "badv6", "record_type": "AAAA", "values": ["1.2.3.4"], "ttl": 60},
        ).status_code
        == 422
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "@", "record_type": "MX", "values": ["notanint mail.rules.io"], "ttl": 60},
        ).status_code
        == 422
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "@", "record_type": "CAA", "values": ["0 badtag example.com"], "ttl": 60},
        ).status_code
        == 422
    )

    # CNAME at apex forbidden
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "@", "record_type": "CNAME", "values": ["target.example.com"], "ttl": 60},
        ).status_code
        == 422
    )

    # Create A record at app.rules.io, then duplicate must fail (409) & CNAME at same name must fail (409)
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "app", "record_type": "A", "values": ["192.0.2.10"], "ttl": 300},
        ).status_code
        == 201
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "app", "record_type": "A", "values": ["192.0.2.11"], "ttl": 300},
        ).status_code
        == 409
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "app", "record_type": "CNAME", "values": ["other.rules.io"], "ttl": 300},
        ).status_code
        == 409
    )

    # Create CNAME at blog.rules.io, then A at blog.rules.io must fail (409)
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "blog", "record_type": "CNAME", "values": ["app.rules.io"], "ttl": 300},
        ).status_code
        == 201
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "blog", "record_type": "A", "values": ["192.0.2.20"], "ttl": 300},
        ).status_code
        == 409
    )

    # System NS/SOA cannot be deleted
    sys_records = auth_client.get(f"/api/hosted-zones/{zone_id}/records").json()["items"]
    sys_ns = next(r for r in sys_records if r["is_system_record"] and r["record_type"] == "NS")
    del_sys = auth_client.delete(f"/api/hosted-zones/{zone_id}/records/{sys_ns['id']}")
    assert del_sys.status_code == 409
    assert del_sys.json()["code"] == "SYSTEM_RECORD_PROTECTED"

    # Cross-user access blocked
    assert other_auth_client.get(f"/api/hosted-zones/{zone_id}/records").status_code == 403
    assert (
        other_auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "evil", "record_type": "A", "values": ["1.1.1.1"], "ttl": 60},
        ).status_code
        == 403
    )


def test_batch_create_atomic_rollback_and_bulk_delete(auth_client: TestClient) -> None:
    """Verify atomic multi-record creation, health check / routing config fields, and bulk delete."""
    zone_id = _create_zone(auth_client, "batch-test.com")

    # Atomic rollback if second record in batch conflicts (CNAME vs A)
    bad_batch = auth_client.post(
        f"/api/hosted-zones/{zone_id}/records/batch",
        json={
            "records": [
                {"name": "conflict", "record_type": "A", "values": ["192.0.2.50"], "ttl": 300},
                {"name": "conflict", "record_type": "CNAME", "values": ["batch-test.com."], "ttl": 300},
            ]
        },
    )
    assert bad_batch.status_code == 409
    assert bad_batch.json()["code"] == "CNAME_CONFLICT"

    # Verify first record was rolled back
    listed_after_fail = auth_client.get(f"/api/hosted-zones/{zone_id}/records?search=conflict")
    assert listed_after_fail.json()["total"] == 0

    # Valid multi-record Quick Create batch with health_check_id and routing_config
    good_batch = auth_client.post(
        f"/api/hosted-zones/{zone_id}/records/batch",
        json={
            "records": [
                {
                    "name": "web1",
                    "record_type": "A",
                    "values": ["192.0.2.10"],
                    "ttl": 60,
                    "routing_policy": "WEIGHTED",
                    "set_identifier": "web1-primary",
                    "health_check_id": "hc-mock-001",
                    "routing_config": {"weight": 70},
                },
                {
                    "name": "web2",
                    "record_type": "TXT",
                    "values": ['"verification=ok"'],
                    "ttl": 300,
                },
            ]
        },
    )
    assert good_batch.status_code == 201
    created = good_batch.json()
    assert len(created) == 2
    assert created[0]["health_check_id"] == "hc-mock-001"
    assert created[0]["routing_config"] == {"weight": 70}

    # Bulk delete including a system record must fail cleanly without partial delete
    all_records = auth_client.get(f"/api/hosted-zones/{zone_id}/records").json()["items"]
    sys_soa = next(r for r in all_records if r["is_system_record"] and r["record_type"] == "SOA")
    blocked_bulk = auth_client.post(
        f"/api/hosted-zones/{zone_id}/records/bulk-delete",
        json={"record_ids": [created[0]["id"], sys_soa["id"]]},
    )
    assert blocked_bulk.status_code == 409
    assert blocked_bulk.json()["code"] == "SYSTEM_RECORD_PROTECTED"

    # Bulk delete user records succeeds
    ok_bulk = auth_client.post(
        f"/api/hosted-zones/{zone_id}/records/bulk-delete",
        json={"record_ids": [created[0]["id"], created[1]["id"]]},
    )
    assert ok_bulk.status_code == 200
    assert ok_bulk.json()["deleted_count"] == 2
    assert auth_client.get(f"/api/hosted-zones/{zone_id}/records").json()["total"] == 2


def test_record_boundaries_and_literal_search(auth_client: TestClient) -> None:
    zone = _create_zone(auth_client)
    path = f"/api/hosted-zones/{zone}/records"
    for kind, value in [
        ("A", "192.0.2.256"),
        ("AAAA", "fe80::1%en0"),
        ("CNAME", "bad name"),
        ("TXT", "x" * 4097),
        ("MX", "1_0 mail.example.com"),
        ("NS", "-bad.example"),
        ("PTR", "bad..example"),
        ("SRV", "1 2 65536 service.example"),
        ("CAA", '0 issue "unclosed'),
    ]:
        result = auth_client.post(path, json={
            "name": "test", "record_type": kind, "values": [value],
        })
        assert result.status_code == 422, kind

    data = {"name": "_test", "record_type": "A", "values": ["192.0.2.5"]}
    for ttl in (-1, 2147483648, True, "5", 2.5, None):
        assert auth_client.post(path, json={**data, "ttl": ttl}).status_code == 422
    assert auth_client.post(path, json={**data, "name": "outside."}).status_code == 422
    created = auth_client.post(path, json={**data, "ttl": 0})
    assert created.status_code == 201
    record_id = created.json()["id"]
    for term in ("_", record_id, "192.0.2.5"):
        result = auth_client.get(path, params={"search": term}).json()
        assert [item["id"] for item in result["items"]] == [record_id]
    assert auth_client.get(path, params={"search": "%"}).json()["total"] == 0
    other = _create_zone(auth_client, "another.example")
    assert auth_client.get(f"/api/hosted-zones/{other}/records/{record_id}").status_code == 404
    assert auth_client.patch(f"{path}/{record_id}", json={"ttl": False}).status_code == 422
    assert auth_client.get(f"{path}/{record_id}").json()["ttl"] == 0
