# AQUA-ETHIC: project understanding

This document describes the repository at [`fdc7a632d098`](https://github.com/ANTOJERRIN/AQUA-ETHIC/tree/fdc7a632d098134b96b6e7d8df29cd1846b13bfe). It is a source review inspired by the evidence-first approach in [REA](https://github.com/ANTOJERRIN/Reverse-engineer); the REA tool was not run. It describes the code inspected, not a live deployment or a complete audit.

## Problem and purpose

Explore water-quality monitoring and integrity tracking for sensor readings.

## Stack and responsibilities

- **Frontend:** React/Vite web frontend and a Flutter client are present.
- **Backend:** Node.js Express API, Sequelize, telemetry simulator and ESP32 probe code.
- **Data and database:** SQLite via Sequelize; reading hash and blockchain integration are described in the project.

## Main workflow

Device or simulator produces readings → API validates, hashes and stores them → client polls latest readings for the selected location and falls back to mock data when unavailable.

## Limits and open questions

The controller imports a blockchain service missing from the reviewed tree and labels blockchain operations mock. Do not assume live chain verification or actual sensor deployment; the frontend starts in an authenticated-looking state.

Further investigation should trace additional paths and run relevant checks before treating this overview as exhaustive or relying on deployment behavior.

## Evidence inspected

- [`backend/src/server.js`](https://github.com/ANTOJERRIN/AQUA-ETHIC/blob/fdc7a632d098134b96b6e7d8df29cd1846b13bfe/backend/src/server.js)
- [`backend/src/controllers/sensorController.js`](https://github.com/ANTOJERRIN/AQUA-ETHIC/blob/fdc7a632d098134b96b6e7d8df29cd1846b13bfe/backend/src/controllers/sensorController.js)
- [`frontend/src/App.jsx`](https://github.com/ANTOJERRIN/AQUA-ETHIC/blob/fdc7a632d098134b96b6e7d8df29cd1846b13bfe/frontend/src/App.jsx)
- [`README.md`](https://github.com/ANTOJERRIN/AQUA-ETHIC/blob/fdc7a632d098134b96b6e7d8df29cd1846b13bfe/README.md)
