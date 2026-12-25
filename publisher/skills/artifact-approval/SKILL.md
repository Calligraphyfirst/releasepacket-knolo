---
name: artifact-approval
description: "approval exact revision SHA-256 digest stale approval review"
---
# Exact revision and byte identity
The review record must name the same document ID, exact revision token, and a full lowercase SHA-256 digest of the reviewed bytes. It must record APPROVED. Matching a filename or revision alone is insufficient: same revision with changed bytes, a different revision, missing approval, multiple approvals, or a rejected review holds release. The checker validates supplied digest declarations, not the underlying files or the reviewer identity. Verify hashes from actual release bytes in the calling workflow and verify review authority separately. No system mutation is permitted.
