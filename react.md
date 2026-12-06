# React Implementation – E5

## 1. Introduction

The purpose of this assignment was to rebuild the Lapuan Lepakot API-based listing page using React, TypeScript and Vite. The original website was developed using HTML, CSS and vanilla JavaScript.

The React application maintains the original visual design while introducing reusable components, state management and client-side routing.

## 2. React Implementation

The application was divided into reusable components:

- App.tsx – Main application, state management and routing.
- MatchItem.tsx – Displays an individual match.
- MatchList.tsx – Displays the match table.
- FilterBar.tsx – Handles team filtering.
- TrainingList.tsx – Displays weekly training schedules.
- MatchDetails.tsx – Displays individual match details.
- api.ts – Handles API requests, pagination and HTTP 429 retries.
- types.ts – Defines TypeScript interfaces.

React hooks such as useState and useEffect were used to manage application state and retrieve API data. Typed props were used to transfer information between components.

React Router was implemented to navigate between matches, individual match details and training schedules without reloading the entire website.

## 3. Comparison with Vanilla JavaScript

| Feature | Vanilla JavaScript | React |
|---|---|---|
| DOM manipulation | Manual | Declarative rendering |
| State management | JavaScript variables | useState |
| API integration | Fetch API | Fetch API with useEffect |
| Code organization | Functions | Reusable components |
| Type safety | Dynamic typing | TypeScript interfaces |
| Navigation | HTML pages | React Router |
| Build process | Not required | Vite |
| Filter preferences | LocalStorage | LocalStorage |

React provides a more structured approach to developing and maintaining larger applications. However, vanilla JavaScript is simpler for smaller websites and does not require additional framework dependencies.

## 4. Numerical Measurements

The file sizes were measured using PowerShell. The React measurements were taken from the production dist folder.

| Measurement | Vanilla JavaScript | React |
|---|---:|---:|
| HTML | 5,596 bytes | 510 bytes |
| CSS | 10,706 bytes | 8,087 bytes |
| JavaScript | 17,239 bytes | 271,160 bytes |
| Total | 33,541 bytes | 279,757 bytes |
| Build time | Not required | 1.11 seconds |

The React production build transformed 32 modules. The combined compressed HTML, CSS and JavaScript size reported by Vite was approximately 88.50 kB.

The React implementation was approximately 8.34 times larger than the original implementation because it includes framework dependencies, routing and additional functionality.

SVG assets and API responses were excluded from the comparison. Actual browser loading times were not measured.

## 5. Testing

The application was tested locally using Microsoft Edge and Developer Tools.

The following features were verified:

- Successful API data retrieval.
- Loading all 24 matches through pagination.
- Original website styling.
- Individual match details and period results.
- React Router navigation to match details.
- Match details layout at 315px mobile width.
- Successful TypeScript compilation and production build.

HTTP 429 rate limiting was encountered during development. Retry handling was implemented, but complete recovery testing remains necessary.

## 6. Deployment

The React application is configured for deployment using GitHub Actions and GitHub Pages.

The original website is preserved, and the React application is configured to be published in a separate app directory.

## 7. Conclusion

React provides better component reusability, structured state management and type safety compared with vanilla JavaScript. However, it increases the application size and requires a build process.

For the Lapuan Lepakot website, React makes it easier to maintain and extend the application with additional features in the future.