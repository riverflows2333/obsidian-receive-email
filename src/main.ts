import { Plugin, Notice } from 'obsidian';
import { DEFAULT_SETTINGS, ReceiveEmailSettings, ReceiveEmailSettingTab } from "./settings";
import { EmailService } from './email-service';

export default class ReceiveEmailPlugin extends Plugin {
	settings: ReceiveEmailSettings;
	emailService: EmailService;

	async onload() {
		await this.loadSettings();
		this.emailService = new EmailService(this.app, this.app.vault, this.settings);

		// Add Ribbon Icon
		this.addRibbonIcon('mail', 'Fetch Emails', async (evt: MouseEvent) => {
			new Notice('Starting email fetch...');
			await this.emailService.downloadEmails().catch(e => {
				new Notice('Error fetching emails: ' + e);
			});
		});

		// Add Command
		this.addCommand({
			id: 'fetch-emails',
			name: 'Fetch new emails',
			callback: async () => {
				new Notice('Starting email fetch...');
				await this.emailService.downloadEmails();
			}
		});

		// Add Setting Tab
		this.addSettingTab(new ReceiveEmailSettingTab(this.app, this));
	}

	onunload() {
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
		if (this.emailService) this.emailService.settings = this.settings;
	}

	async saveSettings() {
		await this.saveData(this.settings);
		if (this.emailService) this.emailService.settings = this.settings;
	}
}


