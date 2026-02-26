import { App, PluginSettingTab, Setting } from 'obsidian';
import type ReceiveEmailPlugin from './main';

export interface ReceiveEmailSettings {
	emailHost: string;
	emailPort: number;
	emailUser: string;
	emailPass: string;
	mailboxName: string;
	savePath: string;
	attachmentPath: string;
	downloadAttachments: boolean;
	fetchUnseenOnly: boolean;
	tls: boolean;
	allowInsecure: boolean;
}

export const DEFAULT_SETTINGS: ReceiveEmailSettings = {
	emailHost: '',
	emailPort: 993,
	emailUser: '',
	emailPass: '',
	mailboxName: 'INBOX',
	savePath: 'Emails',
	attachmentPath: 'Attachments',
	downloadAttachments: true,
	fetchUnseenOnly: true,
	tls: true,
	allowInsecure: false
}

export class ReceiveEmailSettingTab extends PluginSettingTab {
	plugin: ReceiveEmailPlugin;

	constructor(app: App, plugin: ReceiveEmailPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;

		containerEl.empty();
		containerEl.createEl('h2', {text: 'Receive Email Settings'});

		new Setting(containerEl)
			.setName('Email Host')
			.setDesc('IMAP Server Host (e.g. imap.gmail.com)')
			.addText(text => text
				.setPlaceholder('imap.gmail.com')
				.setValue(this.plugin.settings.emailHost)
				.onChange(async (value) => {
					this.plugin.settings.emailHost = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Email Port')
			.setDesc('IMAP Server Port (Default: 993)')
			.addText(text => text
				.setPlaceholder('993')
				.setValue(String(this.plugin.settings.emailPort))
				.onChange(async (value) => {
					this.plugin.settings.emailPort = Number(value);
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Email User')
			.setDesc('Your email address')
			.addText(text => text
				.setPlaceholder('user@example.com')
				.setValue(this.plugin.settings.emailUser)
				.onChange(async (value) => {
					this.plugin.settings.emailUser = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Email Password')
			.setDesc('Your email password or App Password')
			.addText(text => text
				.setPlaceholder('password')
				.setValue(this.plugin.settings.emailPass)
				.onChange(async (value) => {
					this.plugin.settings.emailPass = value;
					await this.plugin.saveSettings();
				}));
				
		new Setting(containerEl)
			.setName('Enable TLS (SSL)')
			.setDesc('Connect securely via TLS')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.tls)
				.onChange(async (value) => {
					this.plugin.settings.tls = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Allow Insecure SSL (Self-signed)')
			.setDesc('Disable SSL certificate validation (use with caution). May fix "ERR_TLS_CERT_ALTNAME_INVALID"')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.allowInsecure)
				.onChange(async (value) => {
					this.plugin.settings.allowInsecure = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Mailbox Name')
			.setDesc('The IMAP folder to fetch from (e.g. INBOX)')
			.addText(text => text
				.setPlaceholder('INBOX')
				.setValue(this.plugin.settings.mailboxName)
				.onChange(async (value) => {
					this.plugin.settings.mailboxName = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Save Path')
			.setDesc('Path to save email md files relative to vault root')
			.addText(text => text
				.setPlaceholder('Emails')
				.setValue(this.plugin.settings.savePath)
				.onChange(async (value) => {
					this.plugin.settings.savePath = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Attachment Path')
			.setDesc('Path to save email attachments relative to vault root')
			.addText(text => text
				.setPlaceholder('Attachments')
				.setValue(this.plugin.settings.attachmentPath)
				.onChange(async (value) => {
					this.plugin.settings.attachmentPath = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Download Attachments')
			.setDesc('Whether to download attachments')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.downloadAttachments)
				.onChange(async (value) => {
					this.plugin.settings.downloadAttachments = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Fetch Unseen Only')
			.setDesc('Only fetch emails marked as unseen (UNREAD)')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.fetchUnseenOnly)
				.onChange(async (value) => {
					this.plugin.settings.fetchUnseenOnly = value;
					await this.plugin.saveSettings();
				}));
	}
}
