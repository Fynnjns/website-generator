# AI Website Generator

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![n8n](https://img.shields.io/badge/n8n-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Google Sheets](https://img.shields.io/badge/Google_Sheets-34A853?style=for-the-badge&logo=googlesheets&logoColor=white)

An AI-powered automation pipeline that transforms unstructured business information into personalized, responsive website prototypes using large language models, workflow automation and serverless cloud infrastructure.

---

## Table of Contents

- [Overview](#overview)
- [Live Demo](#live-demo)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Frontend Features](#frontend-features)
- [Security and Privacy](#security-and-privacy)
- [Current Limitations](#current-limitations)
- [Future Improvements](#future-improvements)
- [Useful Resources](#useful-resources)
- [Author](#author)

---

## Overview

Creating individual websites for local businesses can be a time-consuming and repetitive process.

This project explores how artificial intelligence and workflow automation can simplify website prototyping by combining information extraction, AI-generated content, reusable website templates and automated cloud deployment.

The current implementation focuses on hair salons. However, the underlying architecture can be adapted to other industries by modifying the AI prompts and website templates.

The entire generation process is orchestrated through n8n, while Cloudflare Workers dynamically render the resulting websites.

## Live Demo

Explore an example of a generated website:

**[View generated website](https://website-pitch-generator.fynn-jansen6.workers.dev/cut)**

The website is an independent design prototype and not an official website of the displayed business.

### AI-Generated Visual Assets

The project uses AI-generated team portraits and animation spritesheets to demonstrate how personalized visual elements can be integrated into automatically generated websites.

<p align="center">
  <img src="./assets/team-01.png" width="30%" alt="AI-generated salon team member 1">
  <img src="./assets/team-02.png" width="30%" alt="AI-generated salon team member 2">
  <img src="./assets/team-03.png" width="30%" alt="AI-generated salon team member 3">
</p>

The displayed portraits are illustrative AI-generated images and do not represent actual employees of the featured businesses.

The corresponding image assets can be found in the [assets directory](./assets).

---

## Key Features

- AI-powered extraction of structured business information
- Automated generation of personalized website content
- Reusable and dynamic website templates
- End-to-end workflow orchestration with n8n
- Authenticated API communication
- Serverless website rendering with Cloudflare Workers
- Persistent website data storage using Workers KV
- Image and animation delivery through Cloudflare R2
- Automated documentation of generated websites in Google Sheets
- Responsive design for desktop and mobile devices
- Interactive image galleries with lightbox functionality
- Canvas-based hair transformation animation
- Image preloading and smooth frame interpolation
- Scroll-triggered animations
- Automatic generation of URL-friendly business slugs
- Reusable AI-generated visual assets

---

## System Architecture

```mermaid
graph TD
    A[Business Information] --> B[n8n Form Trigger]
    B --> C[Information Extraction]
    D[OpenAI Chat Model] --> C
    C --> E[Data Transformation]
    E --> F[AI Content Generation]
    G[OpenAI API] --> F
    F --> H[Merge Data]
    H --> I[Authenticated HTTP Request]
    I --> J[Cloudflare Worker]
    J --> K[Workers KV]
    J --> L[API Response]
    L --> M[Google Sheets]
    N[Website Visitor] --> J
    K --> J
    O[Cloudflare R2] --> J
    J --> P[Generated Website]

    style B fill:#EA4B71,color:#fff
    style D fill:#412991,color:#fff
    style G fill:#412991,color:#fff
    style J fill:#F38020,color:#fff
    style K fill:#F38020,color:#fff
    style O fill:#F38020,color:#fff
    style M fill:#34A853,color:#fff
```

### Workflow

1. Business information is submitted through an n8n form.
2. An OpenAI language model extracts structured information from the input.
3. The extracted information is transformed into a standardized data format.
4. A second AI step generates personalized marketing and website content.
5. Business information and generated content are merged.
6. An authenticated HTTP request sends the resulting JSON payload to a Cloudflare Worker.
7. The Worker generates a URL-friendly slug based on the business name and stores the website data in Workers KV.
8. The Worker returns the generated website URL to n8n.
9. The resulting website URL and business information are recorded in Google Sheets.
10. When a visitor opens the generated website, the Worker retrieves the stored business data and dynamically renders the HTML.
11. Images and animation assets are delivered through Cloudflare R2.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| [n8n](https://n8n.io/) | Workflow automation and orchestration |
| [OpenAI API](https://platform.openai.com/) | Information extraction and content generation |
| [GPT-5 mini](https://platform.openai.com/docs/models/gpt-5-mini) | Language model used in the workflow |
| [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript) | Backend logic and frontend interactions |
| [HTML5](https://developer.mozilla.org/en-US/docs/Web/HTML) | Website structure |
| [CSS3](https://developer.mozilla.org/en-US/docs/Web/CSS) | Responsive design and animations |
| [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) | Interactive hair transformation animation |
| [Cloudflare Workers](https://developers.cloudflare.com/workers/) | Serverless backend and dynamic website rendering |
| [Cloudflare Workers KV](https://developers.cloudflare.com/kv/) | Persistent storage of website data |
| [Cloudflare R2](https://developers.cloudflare.com/r2/) | Image and animation asset storage |
| HTTP / JSON API | Communication between n8n and Cloudflare |
| [Google Sheets](https://sheets.google.com/) | Business data and website URL management |
| [Docker](https://www.docker.com/) | Local n8n development environment |

---

## Repository Structure

```text
website-generator/
├── README.md
├── workflow.json
├── worker.js
└── assets/
    ├── team-01.png
    ├── team-02.png
    ├── team-03.png
    ├── animation_1.png
    ├── animation_2.png
    └── animation_3.png
```

| File / Directory | Description |
|---|---|
| [`workflow.json`](./workflow.json) | Importable n8n automation workflow |
| [`worker.js`](./worker.js) | Cloudflare Worker containing backend logic, website templates, styles and frontend interactions |
| [`assets/`](./assets) | AI-generated team portraits and animation spritesheets |
| [`README.md`](./README.md) | Project documentation and setup instructions |

The original credentials, production configuration and business datasets are not included.

---

## Getting Started

### Prerequisites

To reproduce this project, you need the following services and accounts:

| Service | Link |
|---|---|
| n8n | [n8n Website](https://n8n.io/) |
| OpenAI API | [Create an OpenAI Account](https://platform.openai.com/signup) |
| OpenAI API Key | [Create an API Key](https://platform.openai.com/api-keys) |
| Cloudflare | [Cloudflare Dashboard](https://dash.cloudflare.com/) |
| Google Account | [Google Account](https://accounts.google.com/) |
| Google Sheets | [Google Sheets](https://sheets.google.com/) |
| Google Cloud | [Google Cloud Console](https://console.cloud.google.com/) |
| Docker Desktop | [Download Docker Desktop](https://www.docker.com/products/docker-desktop/) |

All services must be configured using your own accounts and credentials.

Cloud services and API usage may incur costs depending on your selected plans and usage.

### 1. Clone the Repository

Clone the repository using Git:

```bash
git clone https://github.com/Fynnjns/website-generator.git
cd website-generator
```

Alternatively, download the repository as a ZIP file:

1. Open the GitHub repository.
2. Click the green **Code** button.
3. Select **Download ZIP**.
4. Extract the downloaded archive.

The repository must be public, or you must have access to it.

---

### 2. Run n8n Locally

The project was developed using a local Docker-based n8n installation.

Download and install Docker Desktop:

**[Download Docker Desktop](https://www.docker.com/products/docker-desktop/)**

Start Docker Desktop before executing the following commands.

Create a persistent Docker volume:

```bash
docker volume create n8n_data
```

Start the n8n container:

```bash
docker run -d \
  --name n8n \
  --restart unless-stopped \
  -p 127.0.0.1:5678:5678 \
  -e TZ=Europe/Berlin \
  -e GENERIC_TIMEZONE=Europe/Berlin \
  -v n8n_data:/home/node/.n8n \
  docker.n8n.io/n8nio/n8n
```

Open n8n in your browser:

**[http://localhost:5678](http://localhost:5678)**

The persistent Docker volume ensures that workflows and configuration are retained when the container is restarted.

The port is bound to localhost to avoid exposing the n8n instance directly to the network.

If you already have a compatible n8n installation, you can skip this step.

Additional resources:

- [Official n8n Docker Installation Guide](https://docs.n8n.io/hosting/installation/docker/)
- [Docker Documentation](https://docs.docker.com/)
- [n8n Documentation](https://docs.n8n.io/)

---

### 3. Import the Workflow

The complete automation workflow is available in [`workflow.json`](./workflow.json).

1. Open your n8n instance.
2. Create a new workflow.
3. Open the workflow menu.
4. Select **Import from File**.
5. Select the downloaded `workflow.json` file.
6. Save the imported workflow.
7. Configure the required credentials and external services before running it.

The workflow contains eight connected nodes, including the language model sub-node.

No production credentials are included.

---

### 4. Configure OpenAI

The workflow uses OpenAI for structured information extraction and personalized website content generation.

#### Create an API Key

1. Open the [OpenAI API Platform](https://platform.openai.com/).
2. Sign in or create an account.
3. Navigate to the [API Keys section](https://platform.openai.com/api-keys).
4. Create a new secret API key.
5. Copy the generated key and store it securely.
6. Configure API billing if required.

Manage billing and API credits here:

**[OpenAI Billing Dashboard](https://platform.openai.com/settings/organization/billing/overview)**

Monitor your API usage here:

**[OpenAI Usage Dashboard](https://platform.openai.com/usage)**

#### Configure n8n Credentials

In n8n, create an OpenAI credential using your API key.

Assign the credential to both of the following nodes:

- `OpenAI Chat Model`
- `Message a model`

The workflow uses `gpt-5-mini` for information extraction and content generation.

You may select a different compatible model depending on your requirements and API access.

Never store your actual API key directly in the workflow JSON.

Additional resources:

- [OpenAI API Documentation](https://platform.openai.com/docs/)
- [OpenAI Models](https://platform.openai.com/docs/models)
- [OpenAI API Pricing](https://openai.com/api/pricing/)
- [n8n OpenAI Credentials](https://docs.n8n.io/integrations/builtin/credentials/openai/)

---

### 5. Deploy the Cloudflare Worker

The Cloudflare Worker serves as the backend of the website generation system.

Open the Cloudflare dashboard:

**[Cloudflare Dashboard](https://dash.cloudflare.com/)**

#### Create the Worker

1. Sign in to your Cloudflare account.
2. Navigate to Workers & Pages.
3. Create a new Worker.
4. Open the Worker code editor.
5. Replace the default Worker code with the contents of [`worker.js`](./worker.js).
6. Save and deploy the Worker.

Documentation:

**[Cloudflare Workers Getting Started](https://developers.cloudflare.com/workers/get-started/)**

#### Create a Workers KV Namespace

Workers KV stores the business information and generated website content.

1. Open the Cloudflare Dashboard.
2. Navigate to Workers KV.
3. Create a new KV namespace.
4. Choose a namespace name, for example:

```text
WEBSITE_PITCHES
```

5. Open your Worker settings.
6. Add a KV namespace binding named:

```text
PITCHES
```

7. Select the newly created KV namespace.

Documentation:

**[Cloudflare Workers KV Documentation](https://developers.cloudflare.com/kv/)**

#### Create an R2 Bucket

Cloudflare R2 stores the image and animation assets used by the generated websites.

1. Navigate to R2 Object Storage.
2. Create a new R2 bucket.
3. Choose a bucket name, for example:

```text
website-assets
```

4. Open your Worker settings.
5. Add an R2 bucket binding named:

```text
ASSETS
```

6. Select the newly created R2 bucket.

Documentation:

**[Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)**

The R2 bucket does not need to be publicly accessible. The Worker serves the supported image files through its asset endpoint.

#### Configure the API Secret

The website creation endpoint is protected by a custom Bearer token.

Generate a strong random secret locally:

```bash
openssl rand -hex 32
```

Open your Worker settings and add a new secret:

| Setting | Value |
|---|---|
| Variable name | `API_SECRET` |
| Variable type | Secret |
| Value | Your generated secret |

The same secret must later be configured in the n8n HTTP Request node.

Do not commit the generated secret to GitHub.

Documentation:

**[Cloudflare Workers Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)**

#### Required Bindings

Your Worker must have the following configuration:

| Binding Name | Type | Purpose |
|---|---|---|
| `PITCHES` | Workers KV namespace | Stores generated website data |
| `ASSETS` | R2 bucket | Stores images and animation assets |
| `API_SECRET` | Secret | Authenticates incoming website generation requests |

The binding names must match the names used in the Worker source code.

The actual KV namespace and R2 bucket names can be chosen freely.

Documentation:

**[Cloudflare Worker Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/)**

---

### 6. Configure the HTTP Request Node

Open the `HTTP Request` node in n8n.

Replace the placeholder URL:

```text
https://example.invalid/api/create
```

With your own Worker endpoint:

```text
https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/api/create
```

You can find your Worker URL in the [Cloudflare Dashboard](https://dash.cloudflare.com/).

Configure the authentication method:

| Setting | Value |
|---|---|
| Method | POST |
| Authentication | Generic Credential Type |
| Generic Auth Type | Header Auth |
| Header Name | Authorization |
| Header Value | Bearer YOUR_WORKER_TOKEN |
| Body Content Type | JSON |

Replace `YOUR_WORKER_TOKEN` with the same secret stored as `API_SECRET` in your Cloudflare Worker.

The token is a custom application secret, not a Cloudflare account API token.

Store it in the n8n credential manager rather than directly in the workflow JSON.

The JSON body and field mappings are already included in the imported workflow and normally do not require changes.

Documentation:

**[n8n HTTP Request Node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/)**

---

### 7. Configure Google Sheets

Google Sheets is used to store extracted business information, generated website URLs and contact status.

Create a new spreadsheet:

**[Create a Google Spreadsheet](https://sheets.new/)**

Add the following column names to the first row:

```text
name
category
address
rating
reviewCount
phone
website
openingHours
positiveFeedback
negativeFeedback
description
demoUrl
contactStatus
success
slug
```

Each name represents a separate spreadsheet column.

Alternatively, copy the following tab-separated line and paste it into cell A1:

```text
name	category	address	rating	reviewCount	phone	website	openingHours	positiveFeedback	negativeFeedback	description	demoUrl	contactStatus	success	slug
```

#### Configure Google OAuth Credentials

For a self-hosted n8n installation, you may need to configure your own Google OAuth application.

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a Google Cloud project.
3. Enable the Google Sheets API and Google Drive API.
4. Configure the OAuth consent screen.
5. Create an OAuth client ID for a web application.
6. Add the OAuth redirect URL displayed in your n8n credential configuration.
7. Copy the client ID and client secret into n8n.
8. Connect your Google account.

Useful links:

- [Google Cloud Console](https://console.cloud.google.com/)
- [Google Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com)
- [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com)
- [Google OAuth Credentials](https://console.cloud.google.com/apis/credentials)
- [n8n Google OAuth2 Setup Guide](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/)

#### Configure the Google Sheets Node

Open the `Append row in sheet` node in n8n.

Configure:

- Your own Google Sheets OAuth credentials
- Your own spreadsheet ID
- Your own worksheet name

Replace the existing placeholders:

```text
YOUR_GOOGLE_SHEET_ID
YOUR_SHEET_NAME
```

The spreadsheet ID can be found in the spreadsheet URL:

```text
https://docs.google.com/spreadsheets/d/YOUR_GOOGLE_SHEET_ID/edit
```

Verify the column mappings after selecting your spreadsheet.

The `success` and `slug` columns are reserved for optional additional mappings. They are not automatically populated by the current workflow configuration.

Documentation:

**[n8n Google Sheets Node](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.googlesheets/)**

---

### 8. Configure Image Assets

The Worker uses Cloudflare R2 to deliver AI-generated team portraits and hair transformation animation spritesheets.

The required image files are intended to be available in the repository:

**[Open the Assets Directory](./assets)**

#### Required Files

| File | Purpose |
|---|---|
| [`team-01.png`](./assets/team-01.png) | Example salon manager |
| [`team-02.png`](./assets/team-02.png) | Example stylist |
| [`team-03.png`](./assets/team-03.png) | Example barber |
| [`animation_1.png`](./assets/animation_1.png) | Hair transformation frames 1–6 |
| [`animation_2.png`](./assets/animation_2.png) | Hair transformation frames 7–12 |
| [`animation_3.png`](./assets/animation_3.png) | Hair transformation frames 13–18 |

#### Upload the Assets to R2

1. Download or clone this repository.
2. Open the local `assets` directory.
3. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/).
4. Navigate to R2 Object Storage.
5. Select the R2 bucket created earlier.
6. Upload all six PNG files individually to the root of the bucket.

The bucket should contain the following object keys:

```text
website-assets/
├── team-01.png
├── team-02.png
├── team-03.png
├── animation_1.png
├── animation_2.png
└── animation_3.png
```

**Important:** Do not upload the files into an additional `assets/` subdirectory inside the R2 bucket.

The Worker already adds the `/assets/` URL prefix when serving images.

For example:

```text
https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/assets/team-01.png
```

This URL retrieves the R2 object with the key `team-01.png`.

#### Hair Transformation Animation

The hair transformation animation consists of three AI-generated spritesheets.

Each spritesheet contains six frames arranged in a grid of three columns and two rows.

```text
+---------+---------+---------+
| Frame 1 | Frame 2 | Frame 3 |
+---------+---------+---------+
| Frame 4 | Frame 5 | Frame 6 |
+---------+---------+---------+
```

The resulting animation consists of 18 frames.

Example spritesheet:

<p align="center">
  <img src="./assets/animation_1.png" width="75%" alt="AI-generated hair transformation spritesheet">
</p>

The frontend uses the HTML Canvas API to extract individual frames and create smooth visual transitions.

The animation can be controlled through an interactive slider and replay button.

Developers may replace the provided images with their own assets, provided that the expected filenames and spritesheet dimensions are maintained.

If the assets directory is not available, equivalent images must be supplied manually.

#### Additional Images

Additional placeholder images are loaded from external [Unsplash](https://unsplash.com/) URLs defined in the Worker source code.

These URLs can be replaced with your own images.

All images must be used in accordance with their applicable usage terms and permissions. The AI-generated assets are illustrative and do not represent verified employees or actual salon work.

---

### 9. Generate Your First Website

After configuring the required services:

1. Open the imported workflow in n8n.
2. Open the `On form submission` node.
3. Start a test execution.
4. Open the test form.
5. Submit business information.

Example input:

```text
Example Hair Studio

Kategorie: Friseursalon
Adresse: Beispielstraße 12, 12345 Beispielstadt

Bewertung: 4,8
Anzahl der Bewertungen: 120

Öffnungszeiten:
Montag: Geschlossen
Dienstag: 09:00-18:00
Mittwoch: 09:00-18:00
Donnerstag: 09:00-18:00
Freitag: 09:00-18:00
Samstag: 09:00-14:00
Sonntag: Geschlossen

Kundenfeedback:
Freundliches Team, professionelle Beratung,
moderne Haarschnitte und angenehme Atmosphäre.
```

This example contains fictional business information.

The workflow should perform the following steps:

1. Extract the structured business data.
2. Generate personalized website content.
3. Send the resulting data to Cloudflare.
4. Store the website data in Workers KV.
5. Return the generated website URL.
6. Append the business information to Google Sheets.

Example generated URL:

```text
https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/example-hair-studio
```

The generated website URL should also be available in your Google spreadsheet.

Open the generated website in your browser to verify the result.

---

## API Reference

### Create a Website

```http
POST /api/create
```

Required headers:

```http
Authorization: Bearer YOUR_WORKER_TOKEN
Content-Type: application/json
```

Example request body:

```json
{
  "name": "Example Hair Studio",
  "category": "Friseursalon",
  "address": "Beispielstraße 12, 12345 Beispielstadt",
  "rating": 4.8,
  "reviewCount": 120,
  "phone": "",
  "website": "",
  "openingHours": "Di–Fr 09:00–18:00; Sa 09:00–14:00",
  "positiveFeedback": "Freundliches Team und professionelle Beratung.",
  "negativeFeedback": "",
  "description": "Ein moderner Friseursalon.",
  "headline": "Dein Haar. Dein Stil.",
  "subheadline": "Entdecke einen neuen Look.",
  "aboutTitle": "Raum für Individualität",
  "aboutText": "Ein modernes Salonkonzept mit individueller Beratung."
}
```

Example response:

```json
{
  "success": true,
  "slug": "example-hair-studio",
  "demoUrl": "https://example.invalid/example-hair-studio"
}
```

#### Response Status Codes

| Status Code | Description |
|---|---|
| 200 | Website data successfully created |
| 400 | Invalid JSON or missing company name |
| 401 | Invalid or missing authorization token |
| 405 | Unsupported HTTP method |
| 500 | Server configuration or storage error |

### Retrieve a Generated Website

```http
GET /{company-slug}
```

Example:

```http
GET /example-hair-studio
```

The Worker retrieves the corresponding website data from Workers KV and renders the HTML dynamically.

### Retrieve Image Assets

```http
GET /assets/{filename}
```

Example:

```http
GET /assets/team-01.png
```

The Worker retrieves supported image assets from the configured R2 bucket.

Only explicitly supported filenames are served by the asset endpoint.

---

## Frontend Features

The generated websites include:

- Responsive navigation and hero sections
- AI-generated marketing headlines
- Personalized business descriptions
- Service and pricing sections
- Example team presentation
- Interactive hair transformation slider
- Canvas-based animation rendering
- Smooth transitions between animation frames
- Interactive image gallery
- Keyboard and touch navigation
- Business opening hours
- Google Maps navigation links
- Social media icon placeholders
- Scroll-triggered reveal animations
- Reduced-motion support

The frontend is implemented using native HTML, CSS and JavaScript without a frontend framework.

Website content is rendered dynamically on Cloudflare's serverless infrastructure.

---

## Security and Privacy

The project separates application logic from sensitive configuration.

Security measures include:

- Bearer-token authentication for the website creation endpoint
- Cloudflare Secrets for backend authentication
- n8n credential management for external services
- HTML escaping for dynamically rendered business information
- Basic JSON validation
- Restricted image asset filenames
- Explicit HTTP method validation
- No production credentials included in the repository
- Localhost-only Docker port binding in the example setup

Sensitive information must never be committed to the repository.

This includes:

- OpenAI API keys
- Cloudflare API tokens
- Worker authentication secrets
- Google OAuth client secrets
- Private spreadsheet links and IDs
- Production business datasets
- n8n credential exports
- Environment files containing secrets

### Important Deployment Considerations

This repository is a portfolio prototype and is not intended to represent a fully production-ready application.

Before using it in production:

- Protect the n8n form against unauthorized submissions.
- Configure rate limiting and abuse protection.
- Monitor external API usage and cloud service costs.
- Implement stronger input validation and request size limits.
- Prevent accidental overwriting of existing business slugs.
- Implement access control for private website previews.
- Verify generated AI content before publishing.
- Ensure appropriate permissions for business information and image assets.
- Review the applicable terms of external data providers.
- Provide applicable privacy policies and legal notices.

Generated website URLs are publicly accessible by default.

Search engine exclusion through `noindex` does not provide access control.

### Cost Management

The project uses external APIs and cloud infrastructure that may incur usage-based costs.

Monitor usage through the respective platforms:

- [OpenAI API Usage](https://platform.openai.com/usage)
- [OpenAI Billing](https://platform.openai.com/settings/organization/billing/overview)
- [Cloudflare Dashboard](https://dash.cloudflare.com/)
- [Cloudflare Workers Pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Cloudflare R2 Pricing](https://developers.cloudflare.com/r2/pricing/)
- [Cloudflare KV Pricing](https://developers.cloudflare.com/kv/platform/pricing/)

Configure appropriate usage monitoring, access controls and billing notifications before deploying the project publicly.

Billing notifications should not be treated as guaranteed spending limits.

---

## Current Limitations

- Website templates currently focus on hair salons.
- Generated content is primarily written in German.
- Pricing information and team presentations are illustrative placeholders.
- Booking and social media functionality are not connected to real services.
- Image assets must be uploaded to the developer's own R2 bucket.
- Businesses with identical generated slugs may overwrite existing entries.
- AI-generated content requires manual verification.
- External placeholder images depend on third-party availability.
- The sanitized public workflow requires individual service configuration before execution.
- A separate end-to-end test of the public configuration is still pending.

---

## Future Improvements

- Support for additional business categories
- Multiple selectable website templates
- Automated business data collection
- Configurable design themes
- Automated content validation
- Website preview access control
- Customer-facing configuration dashboard
- Automated testing and deployment
- Improved multilingual support
- Cost and usage monitoring
- Unique website identifiers
- Automated asset deployment
- Improved validation of generated content

---

## Project Goals

This project was developed to explore the practical integration of artificial intelligence, automation and cloud infrastructure.

The main technical objectives were:

- Building an end-to-end AI automation pipeline
- Integrating multiple external APIs
- Designing reusable website generation logic
- Implementing serverless backend infrastructure
- Managing persistent data and media storage
- Developing responsive and interactive frontend components
- Separating sensitive credentials from application code
- Reducing repetitive manual work through automation
- Improving the reproducibility of AI-powered software projects

---

## Useful Resources

### Artificial Intelligence

- [OpenAI API Platform](https://platform.openai.com/)
- [Create an OpenAI API Key](https://platform.openai.com/api-keys)
- [OpenAI API Documentation](https://platform.openai.com/docs/)
- [OpenAI Models](https://platform.openai.com/docs/models)
- [OpenAI API Pricing](https://openai.com/api/pricing/)

### Workflow Automation

- [n8n](https://n8n.io/)
- [n8n Documentation](https://docs.n8n.io/)
- [n8n Docker Installation](https://docs.n8n.io/hosting/installation/docker/)

### Cloud Infrastructure

- [Cloudflare Dashboard](https://dash.cloudflare.com/)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Cloudflare Workers KV](https://developers.cloudflare.com/kv/)
- [Cloudflare R2](https://developers.cloudflare.com/r2/)
- [Cloudflare Workers Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Cloudflare Worker Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/)

### Data Management

- [Google Sheets](https://sheets.google.com/)
- [Create a Google Spreadsheet](https://sheets.new/)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Google Sheets API Documentation](https://developers.google.com/workspace/sheets/api/guides/concepts)

### Development

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Docker Documentation](https://docs.docker.com/)
- [MDN Web Documentation](https://developer.mozilla.org/)
- [GitHub Documentation](https://docs.github.com/)

---

## Author

**Fynn Jansen**

Computer Science M.Sc. Student  
University of Cologne, Germany

Interests: Artificial Intelligence, Software Engineering, Cloud Computing, Workflow Automation and Creative Web Development.

[![GitHub](https://img.shields.io/badge/GitHub-Fynnjns-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Fynnjns)

[![Portfolio](https://img.shields.io/badge/Portfolio-Visit_Website-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white)](https://portfolio.fynn-jansen6.workers.dev/)

---

*Developed as an independent software engineering and AI automation portfolio project.*
