# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)
# Business Solution – Frontend

The frontend application for a modern multi-tenant Barbershop Business Solution, developed using React and Vite.

## Overview

A responsive and user-friendly interface designed to simplify daily barbershop business operations.

The frontend communicates with the NestJS backend through REST APIs and provides a centralized workspace for managing business activities.

## Features

- Responsive dashboard
- Account management
- Employee management
- Product management
- Service management
- Purchase invoices
- Sales invoices
- Inventory management
- Financial transactions
- Business reports
- API integration
- Form validation

## Technology Stack

- React.js
- Vite
- JavaScript
- Redux
- TanStack Query
- Tailwind CSS
- React Hook Form
- Zod
- Lucide Icons
- Axios

## Configuration

Configure the backend API URL using the frontend environment variable:

`VITE_API_URL`

Create a `.env` file based on `.env.example`.

## Project Status

Currently under active development.

## License

Not specified.
## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
