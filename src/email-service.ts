
import * as Imap from 'imap-simple';
import { simpleParser } from 'mailparser';
import TurndownService from 'turndown';
import sanitize from 'sanitize-filename';
import { Notice, Vault, App, TFile, normalizePath } from 'obsidian';
import { ReceiveEmailSettings } from './settings';

export class EmailService {
    settings: ReceiveEmailSettings;
    vault: Vault;
    app: App;

    constructor(app: App, vault: Vault, settings: ReceiveEmailSettings) {
        this.app = app;
        this.vault = vault;
        this.settings = settings;
    }

    async downloadEmails() {
        const config: Imap.ImapSimpleOptions = {
            imap: {
                user: this.settings.emailUser,
                password: this.settings.emailPass,
                host: this.settings.emailHost,
                port: this.settings.emailPort,
                tls: this.settings.tls,
                authTimeout: 10000,
                tlsOptions: { rejectUnauthorized: !this.settings.allowInsecure },
            },
        };

        if (!config.imap.user || !config.imap.password || !config.imap.host) {
            new Notice('Please configure email settings first.');
            return;
        }

        try {
            new Notice('Connecting to email server...');
            const connection = await Imap.connect(config);
            new Notice('Connected. Opening mailbox...');

            await connection.openBox(this.settings.mailboxName);

            const searchCriteria = [this.settings.fetchUnseenOnly ? 'UNSEEN' : 'ALL'];
            // Fetch the full raw email so mailparser can do its job properly
            const fetchOptions = {
                bodies: [''],
                markSeen: false,
                struct: true
            };

            const messages = await connection.search(searchCriteria, fetchOptions);

            if (messages.length === 0) {
                new Notice('No new emails found.');
                connection.end();
                return;
            }

            new Notice(`Found ${messages.length} email(s). Processing...`);

            const turndownService = new TurndownService();

            for (const item of messages) {
                // Find the raw body part
                const rawBodyPart = item.parts.find((part: any) => part.which === '');
                if (!rawBodyPart) continue;

                const rawBody = rawBodyPart.body;
                const parsed = await simpleParser(rawBody);

                const subject = parsed.subject || 'No Subject';
                const date = parsed.date ? parsed.date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
                const from = parsed.from?.text || 'Unknown';

                // Construct safe filename
                let filename = sanitize(`${date} - ${subject}`).substring(0, 100);

                // Helper to check existence and increment
                const getUniquePath = async (basePath: string, name: string, ext: string) => {
                    let filePath = normalizePath(`${basePath}/${name}.${ext}`);
                    let counter = 1;
                    while (await this.vault.adapter.exists(filePath)) {
                        filePath = normalizePath(`${basePath}/${name}_${counter}.${ext}`);
                        counter++;
                    }
                    return filePath;
                };

                // Prepare attachment save logic
                const attachmentLinks: string[] = [];
                if (this.settings.downloadAttachments && parsed.attachments && parsed.attachments.length > 0) {
                    const attachmentSubfolder = this.settings.attachmentPath || 'Attachments';
                    await this.ensureFolder(attachmentSubfolder);

                    for (const attachment of parsed.attachments) {
                        if (attachment.content) {
                            const originalName = attachment.filename || 'attachment';
                            // Extract extension
                            const lastDot = originalName.lastIndexOf('.');
                            const ext = lastDot !== -1 ? originalName.substring(lastDot + 1) : 'bin';
                            const name = lastDot !== -1 ? originalName.substring(0, lastDot) : originalName;
                            const safeName = sanitize(name);

                            const attachmentPath = await getUniquePath(attachmentSubfolder, safeName, ext);
                            await this.vault.createBinary(attachmentPath, attachment.content);
                            attachmentLinks.push(`![[${attachmentPath}]]`);
                        }
                    }
                }

                // Prepare YAML content (sanitize newlines and escape quotes)
                const safeFrom = (from || '').replace(/[\r\n]+/g, ' ').replace(/"/g, '\\"').trim();
                const safeSubject = (subject || '').replace(/[\r\n]+/g, ' ').replace(/"/g, '\\"').trim();
                const safeDate = parsed.date ? parsed.date.toISOString() : '';

                // Construct Markdown content
                let mdContent = `---
from: "${safeFrom}"
date: ${safeDate}
subject: "${safeSubject}"
email_id: ${item.attributes.uid}
---

# ${safeSubject}

`;
                // Prefer HTML, fallback to text
                if (parsed.html) {
                    mdContent += turndownService.turndown(parsed.html);
                } else if (parsed.textAsHtml) {
                    mdContent += turndownService.turndown(parsed.textAsHtml);
                } else if (parsed.text) {
                    mdContent += parsed.text;
                }

                if (attachmentLinks.length > 0) {
                    mdContent += '\n\n## Attachments\n\n' + attachmentLinks.join('\n');
                }

                // Check for existing email with same ID to prevent duplicates
                const saveSubfolder = this.settings.savePath || 'Emails';
                await this.ensureFolder(saveSubfolder);

                let mdPath = normalizePath(`${saveSubfolder}/${filename}.md`);
                let counter = 1;
                let skipEmail = false;

                while (await this.vault.adapter.exists(mdPath)) {
                    // Read file to check frontmatter
                    const file = this.vault.getAbstractFileByPath(mdPath);
                    if (file instanceof TFile) {
                        const cache = this.app.metadataCache.getFileCache(file);
                        const existingId = cache?.frontmatter?.email_id;

                        // IMAP UIDs can be numbers or strings
                        if (existingId !== undefined && String(existingId) === String(item.attributes.uid)) {
                            console.log(`Email with ID ${item.attributes.uid} already exists at ${mdPath}. Skipping.`);
                            skipEmail = true;
                            break;
                        }
                    } else {
                        // If it's not a file? maybe folder? just skip this name
                    }

                    // Try next filename
                    mdPath = normalizePath(`${saveSubfolder}/${filename}_${counter}.md`);
                    counter++;
                }

                if (!skipEmail) {
                    // Check if the final path exists. It means the loop finished because it didn't find a file at mdPath
                    // Wait, the loop runs WHILE exists(mdPath). So when loop exits, mdPath is free.
                    // UNLESS we break with skipEmail=true.

                    await this.vault.create(mdPath, mdContent);
                }

                // Mark as seen if configured
                if (this.settings.fetchUnseenOnly) {
                    try {
                        await connection.addFlags(item.attributes.uid, 'SEEN');
                    } catch (err) {
                        console.error('Failed to mark email as SEEN', err);
                    }
                }
            }

            new Notice('Email processing complete.');
            connection.end();


        } catch (error) {
            console.error(error);
            new Notice('Error processing emails: ' + error);
        }
    }

    async ensureFolder(path: string) {
        if (!(await this.vault.adapter.exists(path))) {
            await this.vault.createFolder(path);
        }
    }
}
