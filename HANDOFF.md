# Maintainer handoff

1. Confirm which organization will maintain the builder and who can administer Pages, Actions and releases. Keep an offline copy of both ZIP files and SHA256SUMS from the latest working release.
2. Decide between a fork and a [repository transfer](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository). A fork keeps the current deployment available. For a transfer, agree on ownership and continuity of the old logo URL first.
3. Publish the docs directory over HTTPS. Keep index.html and logo.png together. Verify both URLs in a signed-out browser. Update README links and the local fallback URL in docs/index.html. Replace the logo only with authorized artwork. If its proportions change, update the logo height and baseline calculations.
4. Existing signatures retain the exact image URL copied at setup. Keep that image accessible after any move. A stable domain controlled by the organization is preferable before a broad rollout. Test the new URL with a new signature and with a message sent before migration.
5. Verify all three formats, phone links, address links, optional fields, a long name and a narrow screen. Test actual email delivery in Gmail and Outlook. Check the separate logo backup and the release checksums.
6. Keep the MIT notice. Review organization access, Actions write permissions, Pages settings and outstanding pull requests after handoff. Do not copy personal account tokens, browser storage or saved staff details.

To roll back, revert the problematic change on a draft branch. Review and approve the change before publishing it to main. Alternatively, deploy a known-good site ZIP on a separate static host for testing.
