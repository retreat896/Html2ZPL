# Privacy Policy

Effective date: December 24, 2026

This Privacy Policy explains how HTML2ZPL handles information in the application and any self-hosted or cloud deployment of the project.

## Information the application processes

HTML2ZPL can process:

- A username and an account password when you register or log in
- Label projects, editor settings, templates, imported ZPL, uploaded images, and generated thumbnails
- Authentication tokens used to keep you signed in

The project name and label content are stored in project data. Do not include sensitive or confidential information in labels or projects unless you are authorized to do so.

## Where information is stored

The editor stores the active project, editor settings, templates, authentication token, and basic account information in your browser's local storage.

When an account is used with a cloud or local API, project and settings data are sent to that API and stored in its database. The local Node.js deployment uses SQLite. The Cloudflare Worker deployment uses D1.

Any project marked public can be retrieved without authentication through the public project API. Treat public projects as publicly accessible.

## Password handling

Your browser converts the entered password to a SHA-256 hash before sending it to the API. The API hashes that value again with bcrypt and stores only the bcrypt hash. Passwords should not be shared or reused across services.

## Information sharing

HTML2ZPL does not intentionally sell or broker personal information.

Project data is shared with the API you configure or deploy the application against. Public projects are accessible to anyone who has or obtains their public URL or identifier. Hosting providers, network operators, and deployment platforms may process requests and logs according to their own terms and privacy practices.

The application links to GitHub and uses third-party open-source packages. Visiting third-party websites or using those services is subject to their policies.

## Analytics and cookies

The application does not include its own analytics tracker or advertising cookies. Authentication information is stored in browser local storage rather than an application cookie. A deployment or hosting provider may add its own logging or cookie behavior.

## Your choices

You can delete the active project and templates from the editor when those features are available, and you can remove browser-local information by clearing this site's storage. To remove a cloud account or project, use the account and project controls in the application or the repository's issue tracker if those controls are unavailable.

If you self-host HTML2ZPL, you control the database, backups, access controls, retention period, and hosting privacy practices.

## Data retention and security

Browser data remains until you delete it or clear site storage. Cloud projects and account data remain until deleted or removed as part of account or database administration.

HTTPS should be used for all deployed instances. Authentication is intended to restrict access to accounts and private projects, but no software or hosting environment is completely risk-free.

## Children

HTML2ZPL is a general-purpose labeling tool and is not directed to children. It should not be used to collect unnecessary personal information from children.

## Policy changes

The policy may be updated as the application changes. Material updates should be identified by an updated effective date in this file.

## Contact

Privacy questions or requests may be submitted through the [HTML2ZPL GitHub issue tracker](https://github.com/retreat896/Html2ZPL/issues).
