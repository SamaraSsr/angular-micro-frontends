# Shared Libraries and Utilities

This directory contains shared libraries and utilities that can be used across the host application and micro frontends.

## Structure

- `shared/` - Angular library for shared components, services, and utilities (located in projects/shared)
- `types/` - TypeScript type definitions shared across applications
- `utils/` - Common utility functions and helpers

## Usage

These libraries will be configured as shared dependencies in the Module Federation setup to ensure consistent versions across all micro frontends.