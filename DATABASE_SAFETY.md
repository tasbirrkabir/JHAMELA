# JHAMELA — Database Safety & Data Integrity Protocols

## 1. Zero Tolerance Rule: No `TRUNCATE ... CASCADE` in Production

> [!CAUTION]
> **NEVER execute `TRUNCATE ... CASCADE;` on any production database.**
> In PostgreSQL, `TRUNCATE <table> CASCADE;` truncates not only the target table but **all referencing tables that have foreign keys pointing to it**, regardless of whether foreign keys specify `ON DELETE SET NULL` or whether individual rows contain null references.

---

## 2. Foreign Key Architecture & Deletion Safety

| Parent Table | Referencing Table | Foreign Key Column | DB `ON DELETE` Action | Prisma Relation | Deletion Safety |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `IssueCluster` | `Report` | `clusterId` | `SET NULL` (`'n'`) | `onDelete: SetNull` | ✅ Deleting an IssueCluster sets `clusterId = NULL`. The Report is **never deleted**. |
| `IssueCluster` | `SameExperience` | `clusterId` | `SET NULL` (`'n'`) | `onDelete: SetNull` | ✅ Deleting an IssueCluster sets `clusterId = NULL`. The reaction is **never deleted**. |
| `Report` | `SameExperience` | `reportId` | `CASCADE` (`'c'`) | `onDelete: Cascade` | Reactions are child elements of a specific Report. |
| `Service` | `Report` | `serviceId` | `SET NULL` (`'n'`) | `onDelete: SetNull` | Reports survive even if service metadata is updated. |

---

## 3. Safe Cleanup Protocol for Demo / Test Data

When cleaning up or removing demo/test data:

1. **Never use unqualified `DELETE` or `TRUNCATE`**.
2. **Explicitly target only designated test identifiers**:
   ```sql
   -- SAFE: Explicit ID or test condition targeting
   DELETE FROM "IssueCluster" WHERE "slug" IN ('demo-cluster-1', 'test-cluster-2');
   ```
3. **If cleaning all clusters while protecting reports**:
   ```sql
   -- SAFE: Reset cluster foreign key references first, then delete clusters
   UPDATE "Report" SET "clusterId" = NULL WHERE "clusterId" IS NOT NULL;
   DELETE FROM "IssueCluster";
   ```
4. **Mandatory pre-check**:
   ```sql
   -- Always count production reports before and after any maintenance
   SELECT count(*) FROM "Report";
   ```

---

## 4. Production Report Baseline

The canonical single user report is protected under regression test `src/lib/__tests__/data-preservation.test.ts`:
- **ID**: `cmt7lf9gh0001l404mpxsh43j`
- **Service**: `srv_driving_licence_new`
- **Status**: `approved`
- **Text**: `"Dalal dhorle no pera"`
- **Submitted**: `2026-08-24 18:52:25.121 UTC`
