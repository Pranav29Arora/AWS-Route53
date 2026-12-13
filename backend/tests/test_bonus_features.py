from fastapi.testclient import TestClient


def _create_zone(auth_client: TestClient, name: str = "bonus.example.com") -> str:
    resp = auth_client.post(
        "/api/hosted-zones",
        json={"name": name, "zone_type": "PUBLIC", "description": "Bonus test"},
    )
    assert resp.status_code == 201, resp.text
    return resp.json()["id"]


def test_json_and_bind_export_including_selected_bulk_and_warnings(
    auth_client: TestClient,
) -> None:
    zone_id = _create_zone(auth_client, "export-test.example.com")

    r_a = auth_client.post(
        f"/api/hosted-zones/{zone_id}/records",
        json={
            "name": "web",
            "record_type": "A",
            "values": ["192.0.2.1", "192.0.2.2"],
            "ttl": 300,
        },
    )
    assert r_a.status_code == 201
    a_id = r_a.json()["id"]

    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "", "record_type": "TXT", "values": ['"v=spf1 ~all"'], "ttl": 300},
        ).status_code
        == 201
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={
                "name": "",
                "record_type": "MX",
                "values": ["10 mail.export-test.example.com."],
                "ttl": 600,
            },
        ).status_code
        == 201
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={
                "name": "_sip._tcp",
                "record_type": "SRV",
                "values": ["10 5 5060 sip.export-test.example.com."],
                "ttl": 300,
            },
        ).status_code
        == 201
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "", "record_type": "CAA", "values": ['0 issue "amazon.com"'], "ttl": 300},
        ).status_code
        == 201
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={
                "name": "weighted",
                "record_type": "A",
                "values": ["198.51.100.10"],
                "ttl": 60,
                "routing_policy": "WEIGHTED",
                "set_identifier": "w-1",
                "routing_config": {"weight": 80},
            },
        ).status_code
        == 201
    )
    assert (
        auth_client.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={
                "name": "cdn",
                "record_type": "A",
                "values": [],
                "ttl": None,
                "is_alias": True,
                "alias_target": {
                    "hosted_zone_id": "Z2FDTNDATAQYW2",
                    "dns_name": "d111111abcdef8.cloudfront.net.",
                    "evaluate_target_health": False,
                },
            },
        ).status_code
        == 201
    )

    # Full JSON export — verify sanitized payload (no password_hash or user_id)
    json_res = auth_client.get(f"/api/hosted-zones/{zone_id}/export/json")
    assert json_res.status_code == 200
    jdata = json_res.json()
    assert jdata["hosted_zone"]["name"] == "export-test.example.com."
    assert "user_id" not in jdata["hosted_zone"]
    assert "password_hash" not in str(jdata)
    assert len(jdata["records"]) == 9

    # Bulk selected JSON export (only 1 record ID)
    bulk_json = auth_client.get(f"/api/hosted-zones/{zone_id}/export/json?record_ids={a_id}")
    assert bulk_json.status_code == 200
    assert len(bulk_json.json()["records"]) == 1
    assert bulk_json.json()["records"][0]["id"] == a_id

    # Full BIND export — verify $ORIGIN, $TTL, @, relative names, TXT/MX/SRV/CAA, and Route 53 warnings
    bind_res = auth_client.get(f"/api/hosted-zones/{zone_id}/export/bind")
    assert bind_res.status_code == 200
    bdata = bind_res.json()
    assert bdata["filename"] == "export-test.example.com.zone"
    assert "$ORIGIN export-test.example.com." in bdata["content"]
    assert "$TTL 300" in bdata["content"]
    assert "192.0.2.1" in bdata["content"] and "192.0.2.2" in bdata["content"]
    assert '0 issue "amazon.com"' in bdata["content"]
    assert "10 5 5060 sip.export-test.example.com." in bdata["content"]
    assert bdata["skipped_alias_count"] == 1
    assert len(bdata["warnings"]) >= 2

    # Bulk selected BIND export (only the A record)
    bulk_bind = auth_client.get(f"/api/hosted-zones/{zone_id}/export/bind?record_ids={a_id}")
    assert bulk_bind.status_code == 200
    assert bulk_bind.json()["exported_record_count"] == 2
    assert "192.0.2.1" in bulk_bind.json()["content"]


def test_bind_import_preview_commit_and_invalid_rollback(
    auth_client: TestClient,
) -> None:
    zone_id = _create_zone(auth_client, "import-test.example.com")

    valid_zone = """
$ORIGIN import-test.example.com.
$TTL 300
www     300 IN A     192.0.2.50
www     300 IN A     192.0.2.51
ipv6    300 IN AAAA  2001:db8::50
@       300 IN TXT   "v=spf1 ~all"
@       600 IN MX    10 mail.import-test.example.com.
_sip._tcp 300 IN SRV 10 5 5060 sip.import-test.example.com.
@       300 IN CAA   0 issue "letsencrypt.org"
"""

    # 1. Dry-run preview
    preview_res = auth_client.post(
        f"/api/hosted-zones/{zone_id}/import/bind",
        json={"zone_file_text": valid_zone, "dry_run": True},
    )
    assert preview_res.status_code == 200
    pdata = preview_res.json()
    assert pdata["valid"] is True
    assert pdata["imported_count"] == 0
    assert len(pdata["preview_records"]) == 6

    list_before = auth_client.get(f"/api/hosted-zones/{zone_id}/records").json()
    assert list_before["total"] == 2

    # 2. Actual transactional import
    commit_res = auth_client.post(
        f"/api/hosted-zones/{zone_id}/import/bind",
        json={"zone_file_text": valid_zone, "dry_run": False},
    )
    assert commit_res.status_code == 200
    cdata = commit_res.json()
    assert cdata["valid"] is True
    assert cdata["imported_count"] == 6

    list_after = auth_client.get(f"/api/hosted-zones/{zone_id}/records").json()
    assert list_after["total"] == 8

    # 3. Security: $INCLUDE directive must be rejected
    include_res = auth_client.post(
        f"/api/hosted-zones/{zone_id}/import/bind",
        json={"zone_file_text": "$INCLUDE /etc/passwd\n", "dry_run": True},
    )
    assert include_res.status_code == 200
    assert include_res.json()["valid"] is False
    assert "$INCLUDE" in include_res.json()["errors"][0]

    # 4. Atomic rollback: mix 1 valid new record + 1 duplicate record -> 0 new records written
    mixed_zone = """
$ORIGIN import-test.example.com.
$TTL 300
newok   300 IN A 192.0.2.88
www     300 IN A 192.0.2.99
"""
    fail_res = auth_client.post(
        f"/api/hosted-zones/{zone_id}/import/bind",
        json={"zone_file_text": mixed_zone, "dry_run": False},
    )
    assert fail_res.status_code == 422

    list_final = auth_client.get(
        f"/api/hosted-zones/{zone_id}/records?search=newok"
    ).json()
    assert list_final["total"] == 0

    # 5. Syntax error rejected cleanly
    bad_syntax = auth_client.post(
        f"/api/hosted-zones/{zone_id}/import/bind",
        json={"zone_file_text": "not valid ::: bind syntax ???", "dry_run": True},
    )
    assert bad_syntax.status_code == 200
    assert bad_syntax.json()["valid"] is False
