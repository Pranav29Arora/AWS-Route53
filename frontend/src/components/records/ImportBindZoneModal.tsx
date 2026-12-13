"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Table from "@cloudscape-design/components/table";
import Textarea from "@cloudscape-design/components/textarea";
import { useState, type ChangeEvent } from "react";
import { useImportBindZone } from "@/hooks/useHostedZones";
import { ApiClientError } from "@/services/apiClient";
import type { BindImportResponse } from "@/services/hostedZonesApi";

interface ImportBindZoneModalProps {
  zoneId: string;
  zoneName: string;
  visible: boolean;
  onDismiss: () => void;
}

export function ImportBindZoneModal({
  zoneId,
  zoneName,
  visible,
  onDismiss,
}: ImportBindZoneModalProps) {
  const importMutation = useImportBindZone(zoneId);
  const [zoneFileText, setZoneFileText] = useState("");
  const [preview, setPreview] = useState<BindImportResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleClose = () => {
    if (importMutation.isPending) return;
    setPreview(null);
    setErrorMsg(null);
    onDismiss();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 500_000) {
      setErrorMsg("Zone file must be 500 KB or smaller.");
      return;
    }
    const text = await file.text();
    setZoneFileText(text);
    setPreview(null);
    setErrorMsg(null);
    event.target.value = "";
  };

  const handlePreview = async () => {
    setErrorMsg(null);
    if (!zoneFileText.trim()) {
      setErrorMsg("Paste BIND zone file contents or upload a zone file first.");
      return;
    }
    try {
      const res = await importMutation.mutateAsync({
        zone_file_text: zoneFileText,
        dry_run: true,
      });
      setPreview(res);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError
          ? err.message
          : "Failed to parse zone file."
      );
    }
  };

  const handleImport = async () => {
    setErrorMsg(null);
    if (!zoneFileText.trim()) {
      setErrorMsg("Paste BIND zone file contents or upload a zone file first.");
      return;
    }
    try {
      const res = await importMutation.mutateAsync({
        zone_file_text: zoneFileText,
        dry_run: false,
      });
      if (res.valid) {
        setZoneFileText("");
        setPreview(null);
        onDismiss();
      }
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError
          ? err.message
          : "Failed to import zone file."
      );
    }
  };

  return (
    <Modal
      visible={visible}
      size="large"
      closeAriaLabel="Close import zone file modal"
      onDismiss={handleClose}
      header={`Import zone file into ${zoneName}`}
      footer={
        <Box float="right">
          <SpaceBetween direction="horizontal" size="xs">
            <Button
              variant="link"
              disabled={importMutation.isPending}
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              disabled={importMutation.isPending || !zoneFileText.trim()}
              loading={importMutation.isPending}
              onClick={() => void handlePreview()}
            >
              Preview records
            </Button>
            <Button
              variant="primary"
              disabled={
                importMutation.isPending ||
                !preview?.valid ||
                preview.preview_records.length === 0
              }
              loading={importMutation.isPending}
              onClick={() => void handleImport()}
            >
              Import
            </Button>
          </SpaceBetween>
        </Box>
      }
    >
      <SpaceBetween size="m">
        <Box variant="p" color="text-body-secondary">
          Upload or paste a standard BIND zone file. Route 53 validates all
          records and imports them transactionally (no partial writes on
          error). <code>$INCLUDE</code> directives are blocked.
        </Box>

        {errorMsg && <Alert type="error">{errorMsg}</Alert>}

        <FormField
          label="Upload BIND zone file (.zone, .txt)"
          description="Optional: load contents from a local zone file into the editor below."
        >
          <input
            type="file"
            accept=".zone,.txt,.db"
            disabled={importMutation.isPending}
            onChange={(e) => void handleFileChange(e)}
          />
        </FormField>

        <FormField
          label="Zone file"
          description={`Origin defaults to ${zoneName} if $ORIGIN is omitted.`}
        >
          <Textarea
            rows={8}
            value={zoneFileText}
            disabled={importMutation.isPending}
            placeholder={`$ORIGIN ${zoneName}\n$TTL 300\nwww     IN A     192.0.2.10\n@       IN TXT   "v=spf1 ~all"`}
            onChange={({ detail }) => {
              setZoneFileText(detail.value);
              setPreview(null);
              if (errorMsg) setErrorMsg(null);
            }}
          />
        </FormField>

        {preview && preview.warnings.length > 0 && (
          <Alert type="warning" header="Import notices">
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {preview.warnings.map((w, idx) => (
                <li key={`warn-${idx}`}>{w}</li>
              ))}
            </ul>
          </Alert>
        )}

        {preview && preview.errors.length > 0 && (
          <Alert type="error" header="Validation errors">
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {preview.errors.map((err, idx) => (
                <li key={`err-${idx}`}>{err}</li>
              ))}
            </ul>
          </Alert>
        )}

        {preview && preview.preview_records.length > 0 && (
          <Table
            variant="embedded"
            header={
              <Box variant="h4">
                Preview ({preview.preview_records.length} record
                {preview.preview_records.length === 1 ? "" : "s"} ready to import)
              </Box>
            }
            columnDefinitions={[
              {
                id: "name",
                header: "Record name",
                cell: (item) => item.name,
              },
              {
                id: "type",
                header: "Type",
                cell: (item) => <code>{item.record_type}</code>,
              },
              {
                id: "ttl",
                header: "TTL (seconds)",
                cell: (item) => item.ttl,
              },
              {
                id: "values",
                header: "Value",
                cell: (item) => (
                  <div>
                    {item.values.map((v, i) => (
                      <div key={`${item.name}-${i}`}>
                        <code>{v}</code>
                      </div>
                    ))}
                  </div>
                ),
              },
            ]}
            items={preview.preview_records}
          />
        )}
      </SpaceBetween>
    </Modal>
  );
}
