"use client";

import { useState } from "react";
import { AppShell } from "./_components/AppShell";
import { Avatar } from "./_components/Avatar";
import { Badge, type BadgeTone } from "./_components/Badge";
import { Button } from "./_components/Button";
import { EmptyState, ErrorState, Loading, Skeleton } from "./_components/Feedback";
import { Field, SearchInput, Select } from "./_components/Field";
import { PageHeader } from "./_components/PageHeader";
import { Card, Panel } from "./_components/Panel";
import { Table, TBody, TD, TH, THead, TR } from "./_components/Table";
import { Tabs, type TabItem } from "./_components/Tabs";
import styles from "./page.module.css";

type Preview = "empty" | "loading" | "error" | "table";

const previewTabs: Array<TabItem<Preview>> = [
  { value: "empty", label: "Empty" },
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
  { value: "table", label: "Table" },
];

const badgeTones: BadgeTone[] = [
  "applied",
  "screening",
  "interview",
  "offer",
  "hired",
  "rejected",
  "open",
  "closed",
];

const stageOptions = ["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"];

export default function HomePage() {
  const [preview, setPreview] = useState<Preview>("empty");
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("Applied");

  return (
    <AppShell breadcrumb={[{ label: "Workspace" }, { label: "Shell preview" }]}>
      <div className={styles.page}>
        <PageHeader
          eyebrow="FE-2 preview"
          title="Application shell"
          meta="Navigation, shared components, and the loading, empty and error states. FE-4 replaces this page with /jobs."
        />

        <div className={styles.previewHead}>
          <h2 className={styles.previewTitle}>List states</h2>
          <Tabs items={previewTabs} value={preview} onChange={setPreview} label="Preview state" />
        </div>

        {preview === "table" ? (
          <Table label="Applications preview">
            <THead>
              <TR>
                <TH>Candidate</TH>
                <TH>Stage</TH>
                <TH>Updated</TH>
              </TR>
            </THead>
            <TBody>
              <TR>
                <TD colSpan={3}>
                  <EmptyState
                    title="No applications yet"
                    description="Applications appear here once someone applies to a job."
                  />
                </TD>
              </TR>
            </TBody>
          </Table>
        ) : (
          <Card className={styles.preview}>
            {preview === "empty" ? (
              <EmptyState
                title="Nothing to show yet"
                description="This is the empty state every list uses when it has no rows."
              />
            ) : null}
            {preview === "loading" ? (
              <div className={styles.loadingWrap}>
                <Skeleton rows={6} />
                <Loading label="Loading preview" />
              </div>
            ) : null}
            {preview === "error" ? (
              <ErrorState
                title="Couldn't load the preview"
                message="The rest of the shell stays usable. Try again when the connection is back."
                onRetry={() => setPreview("loading")}
              />
            ) : null}
          </Card>
        )}

        <Panel title="Buttons" meta="Each button switches the preview above">
          <div className={styles.row}>
            <Button variant="primary" onClick={() => setPreview("empty")}>
              Show empty
            </Button>
            <Button onClick={() => setPreview("table")}>Show table</Button>
            <Button variant="ghost" onClick={() => setPreview("loading")}>
              Show loading
            </Button>
            <Button variant="danger" onClick={() => setPreview("error")}>
              Show error
            </Button>
            <Button loading>Adding note</Button>
          </div>
        </Panel>

        <div className={styles.grid}>
          <Panel title="Badges">
            <div className={styles.row}>
              {badgeTones.map((tone) => (
                <Badge key={tone} tone={tone} />
              ))}
            </div>
          </Panel>

          <Panel title="Avatars">
            <div className={styles.row}>
              <Avatar name="Priya Raman" size={28} />
              <Avatar name="Priya Raman" size={32} />
              <Avatar name="Priya Raman" size={52} />
              <Avatar name="" size={32} generic />
            </div>
          </Panel>
        </div>

        <Panel title="Fields">
          <div className={styles.formRow}>
            <Field label="Full name" placeholder="Priya Raman" />
            <Select
              label="Stage"
              value={stage}
              onChange={(event) => setStage(event.target.value)}
            >
              {stageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
            <SearchInput
              label="Search candidates"
              value={search}
              onChange={setSearch}
              placeholder="Search by name or email"
            />
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
