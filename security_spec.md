# Security Specification: Warehouse Proposals System

## 1. Data Invariants
- **User Records**:
  - A user document must contain a valid name, email, role, and approval status.
  - The role must be restricted to 'USER', 'ADMIN', or 'OWNER'.
  - Pre-defined Owner cannot be overwritten by unauthorized roles.
- **Proposals**:
  - A proposal must contain all required fields including `proposalName`, `proposerName`, `sapNumber`, `phoneNumber`, `department`, `requirements`, `explanation`, `benefit`, `location`, `month`, `jobTitle`, `managerFeedback`, `submittedAt`, and `ticketNumber`.
  - The status (`managerFeedback`) must only change between 'قيد الانتظار', 'مقبول', or 'مرفوض'.

## 2. The "Dirty Dozen" Payloads
These payloads attempt to bypass Identity, Integrity, and State boundaries:

1. **User - Role Escalation**: Attempting to create or update a user with a spoofed "OWNER" role.
2. **User - Ghost Field Inject**: Attempting to write a user document with an unapproved extra field (`isSuperAdmin: true`).
3. **User - Empty ID Poisoning**: Trying to create a user with an empty or extremely long ID.
4. **User - Invalid Email Format**: Saving a user with an invalid or malicious string for the `email` field.
5. **Proposal - State Skipping**: Direct submission of a proposal with status already set to 'مقبول' (Approved) by a non-manager.
6. **Proposal - Value Poisoning (Too Large)**: Attempting to send a description or benefit string that exceeds safe limits.
7. **Proposal - Missing Required Fields**: Sending a proposal without a `proposerName` or `sapNumber`.
8. **Proposal - ID Poisoning (Junk characters)**: Injecting malicious long characters or path traversals in the Proposal ID.
9. **Proposal - Rogue Field Inject**: Injecting an arbitrary `isUrgent` Boolean field that is not defined in the schema.
10. **Proposal - Fake Timestamp**: Attempting to input a direct, manually-forged future date string instead of a valid timestamp representation.
11. **User - Bypass Approval**: Registering a USER with `isApproved: true` directly from signup if registration should be pending.
12. **Proposal - Overwrite Locked Status**: Attempting to alter any of the core proposal fields (e.g. `proposalName`, `sapNumber`) once the manager feedback is already marked as 'مقبول' or 'مرفوض'.

## 3. Test Cases (Specification)
The rules will ensure that all these dirty payloads return `PERMISSION_DENIED`.
- `create /users/user_dirty_1` with payload containing unauthorized role overrides.
- `update /users/owner-1` with payload attempting to change Owner's password or details without valid authorization.
- `create /proposals/prop_dirty_1` with a payload that has missing required attributes.
- `update /proposals/prop_locked_1` attempting to modify core fields after status is terminal.
