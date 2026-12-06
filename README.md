# LunchSpin

A food-first lunch picker built with React, TypeScript, and Vite. Spin your saved dishes, see which restaurants serve the result, and keep a local lunch history.

## Run locally

```sh
npm install
npm run dev
```

Wheel foods are managed independently from restaurant menus. Restaurant menu entries only appear as wheel matches after a user explicitly links them to a food. Foods, restaurant details, menu verification data, and lunch history are stored in browser localStorage. Existing user menus and history are migrated; built-in sample listings are removed so the app does not present invented restaurants as real.
