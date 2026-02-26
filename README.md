# Obsidian Receive Email Plugin

[English](#english) | [中文](#中文)

## English

A plugin for Obsidian that fetches emails from an IMAP server and saves them as Markdown notes.

### Features

- 📧 **IMAP Support**: Connect to any IMAP-compatible email provider (Gmail, Outlook, etc.).
- 📝 **Email to Markdown**: Converts email HTML content into clean Markdown format.
- 📎 **Attachment Handling**: Automatically downloads attachments to a specified folder and links them in the note.
- 🔄 **Incremental Fetch**: Option to fetch only unseen emails and mark them as seen after saving.
- 🛡️ **Self-Signed Cert Support**: Option to allow insecure SSL connections (useful for internal servers with self-signed certificates).
- ⚙️ **Customizable**: Configure save paths, mailbox folder, and more.

### Installation

1. Download the `main.js`, `manifest.json`, and `styles.css` files from the latest release.
2. Create a folder named `obsidian-receive-email` in your vault's `.obsidian/plugins/` directory.
3. Place the downloaded files into that folder.
4. Reload Obsidian and enable the plugin in **Settings > Community plugins**.

### Configuration

Go to **Settings > Receive Email** to configure:

- **Email Host**: Your IMAP server address (e.g., `imap.gmail.com`).
- **Email Port**: IMAP port (default `993` for SSL).
- **Email User**: Your full email address.
- **Email Password**: Your email password.
  - *Note for Gmail users*: You typically need to generate an **App Password** instead of using your account password.
- **Enable TLS (SSL)**: Whether to connect securely (default: On).
- **Allow Insecure SSL (Self-signed)**: Enable this if you encounter certificate errors (e.g., `ERR_TLS_CERT_ALTNAME_INVALID`). Use with caution.
- **Mailbox Name**: The folder to fetch emails from (default: `INBOX`).
- **Save Path**: The folder in your vault where email notes will be saved.
- **Attachment Path**: The folder where attachments will be saved.
- **Download Attachments**: Toggle attachment downloading on/off.
- **Fetch Unseen Only**: If enabled, only fetches unread emails and marks them as read after saving.

### Usage

1. **Ribbon Icon**: Click the mail icon in the left ribbon to start fetching emails.
2. **Command Palette**: Open the Command Palette (`Ctrl/Cmd + P`) and search for `Receive Email: Fetch new emails`.

---

## 中文

Obsidian Receive Email 是一个可以从 IMAP 服务器接收邮件并将其保存为 Markdown 笔记的插件。

### 功能特点

- 📧 **IMAP 支持**：支持连接任何兼容 IMAP 协议的邮箱（如 Gmail, Outlook, QQ邮箱, 163邮箱或高校/企业邮箱）。
- 📝 **邮件转 Markdown**：自动将邮件的 HTML 正文转换为清晰的 Markdown 格式。
- 📎 **附件处理**：自动下载邮件附件到指定文件夹，并在笔记末尾生成引用链接。
- 🔄 **增量获取**：支持仅获取未读邮件，并在保存后自动标记为已读，避免重复收取。
- 🛡️ **自签名证书支持**：支持允许不安全的 SSL 连接（解决部分内部服务器证书报错问题）。
- ⚙️ **高度可配**：自定义保存路径、收件箱文件夹名称等。

### 安装方法

1. 从 Release 页面下载 `main.js`, `manifest.json`, `styles.css` 文件。
2. 在你的库的 `.obsidian/plugins/` 目录下创建一个名为 `obsidian-receive-email` 的文件夹。
3. 将下载的文件放入该文件夹中。
4. 重启 Obsidian，并在 **设置 > 第三方插件** 中启用该插件。

### 配置说明

进入 **设置 > Receive Email** 进行配置：

- **Email Host**: IMAP 服务器地址（例如 `imap.gmail.com` 或 `imap.stu.xjtu.edu.cn`）。
- **Email Port**: IMAP 端口（默认 `993`，通常用于 SSL连接）。
- **Email User**: 您的完整邮箱地址。
- **Email Password**: 您的邮箱密码。
  - *Gmail/QQ邮箱等用户注意*：通常需要使用**应用专用密码 (App Password)** 或**授权码**，而不是登录密码。
- **Enable TLS (SSL)**: 是否启用安全连接（默认开启）。
- **Allow Insecure SSL (Self-signed)**: 如果遇到证书错误（如 `ERR_TLS_CERT_ALTNAME_INVALID`），请开启此选项。请注意安全风险。
- **Mailbox Name**: 要拉取邮件的文件夹名称（默认为 `INBOX`）。
- **Save Path**: 邮件笔记保存的路径。
- **Attachment Path**: 附件保存的路径。
- **Download Attachments**: 是否下载附件。
- **Fetch Unseen Only**: 如果启用，仅拉取未读邮件，并在下载后将其标记为已读。

### 使用方法

1. **侧边栏图标**：点击左侧边栏的“邮件”图标即可开始拉取。
2. **命令面板**：打开命令面板 (`Ctrl/Cmd + P`)，搜索 `Receive Email: Fetch new emails`。

## Security Note / 安全提示

This plugin stores your email password in the `data.json` file inside the plugin folder in plain text. Please be aware of this if you sync your vault or share it with others.

本插件会将您的邮箱密码以明文形式存储在插件文件夹下的 `data.json` 文件中。如果您同步您的库或与他人分享，请务必注意此风险。建议尽可能使用应用专用密码或授权码，并在不需要时撤销授权。
- `npm i` or `yarn` to install dependencies.
- `npm run dev` to start compilation in watch mode.


