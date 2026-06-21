# Primer Universal Checkout Integration - Submission Report

I successfully completed the core payment integration using Primer’s Web SDK. This document details how I structured the solution, the architecture behind my implementation, my technical assumptions, and the challenges I navigated during development.

## How I Set Up the Integration

I designed a clean, lightweight, decoupled integration split into a frontend presentation layer and a backend request structure.

### 1. Core Infrastructure
**Backend (server.js)**
I built a native Node.js web server using the built-in `http` module to listen locally on port 3000, while leveraging the native `https` module to communicate securely with Primer's remote endpoints. The server handles configuration logic, pre-flight handshakes, formats the checkout payload, and requests client session tokens securely.

**Frontend (primertest.html)**
I integrated Primer’s Universal Checkout Web SDK and core stylesheet using official CDN links (v2.64.4). The frontend uses the native fetch API to send a POST request to the local backend server to retrieve a dynamic session token. Once received, it initializes the checkout UI inside a designated container (`#checkout-container`).

### 2. Transaction Payload Lifecycle
I defined the payment payload statically with the following configuration:
* **Currency and Amount:** I set the amount to `1000`, represented in minor units as cents (10.00 ZAR) to comply with fintech API standards.
* **Order ID Generation:** I generate a unique order ID using a Unix timestamp (`order-${Date.now()}`) to ensure each transaction is unique and prevent duplication.
* **Customer Profile:** Built with realistic regional mapping, structuring the line items and customer billing address to target the South African market.

---

## Key Assumptions

* **South African Operations Context:** I assumed a South Africa–based checkout flow. I aligned all configurations, including currency, line items, and customer billing details, to the ZA region to ensure consistent sandbox behaviour.
* **Security Layering:** I ensured that sensitive credentials such as the Sandbox API key remain strictly on the backend. I did not expose any private keys to the frontend, maintaining proper separation of concerns and security best practices.
* **Single-Use Token Restrictions:** I treated the clientToken as single-use and short-lived. I ensured that each checkout session generates a fresh token and handled successful completion states on the frontend accordingly.

---

## Challenges and Solutions

### 1. Pre-flight Handshakes & Cross-Origin Resource Sharing (CORS) Blocks
* **Problem:** When the frontend attempted to fetch the client token from the backend server running on port 3000, the browser blocked the request due to cross-origin security restrictions and unhandled pre-flight `OPTIONS` requests.
* **Resolution:** I resolved this by adding global headers (`Access-Control-Allow-Origin: *`, `Access-Control-Allow-Headers`, and `Access-Control-Allow-Methods`) directly to the top of the server logic. I then implemented an explicit condition to catch the browser's implicit `OPTIONS` checks, responding instantly with a `204 No Content` status to clear the connection pipeline.

### 2. Network Protocol Redirection (HTTP vs. HTTPS)
* **Problem:** Making outbound requests to Primer's sandbox using Node's standard `http` module resulted in unexpected `307 Temporary Redirect` HTML responses from CloudFront, which caused frontend JSON parsing crashes (`Unexpected token '<'`).
* **Resolution:** Primer's gateway strictly enforces encrypted traffic. I updated the backend infrastructure to use Node's native `https` module for the outbound proxy call to `api.sandbox.primer.io`. This established a secure SSL tunnel on Port 443, bypassing the CloudFront routing blocks completely.

### 3. Edge Firewall Content Validation & Missing Routing Slashes
* **Problem:** Submitting requests initially threw a `411 Length Required` error page from the edge network, followed by payload validation anomalies (`422 Unprocessable Entity`). 
* **Resolution:** I resolved this by appending a strict trailing slash to the API route (`/client-session/`) to match Primer's internal routing schema perfectly. Additionally, I dynamically calculated the payload footprint using `Buffer.byteLength(data)` and appended an explicit `Content-Length` header to satisfy the gateway's validation requirements.

### 4. Browser Security Warnings on Local Files
* **Problem:** Opening `primertest.html` via `file:///` triggered browser warnings indicating that autofill and secure form features were disabled due to an insecure context.
* **Resolution:** I confirmed this is expected behaviour when running files locally without HTTPS. It did not impact functionality. I manually tested using Primer sandbox card credentials and verified successful transaction processing in the Primer sandbox dashboard.

