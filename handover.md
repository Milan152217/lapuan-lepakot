# Website Handover – Lapuan Lepakot ry

Dear Jari Hietala,

The Lapuan Lepakot website has been developed to help parents, players and new members easily find club information, match results and training schedules.

## 1. Original Plan and Final Implementation

The original plan included four pages: Home, About, Matches and Training, and Contact. These pages were implemented using the planned warm colours, simple navigation and responsive design.

Instead of using static sample schedules, the website now retrieves match results, training schedules and club information from an API. A React and TypeScript version was also developed using TanStack Query for data fetching and caching.

Following your change request, individual team filtering was added so parents can view their children's team matches. The selected team is remembered using LocalStorage. A promotional campaign feature and Quick Links menu were also added.

The registration form remains a demonstration because a backend registration service has not been connected.

## 2. Testing and Improvements

I tested the website on desktop and at a mobile screen width of 315 pixels. Testing included team filtering, saved preferences, match pagination, training schedules and campaign display.

The individual team filter correctly displayed five Boys U12 matches from the 24 available matches. The dropdown was also tested on mobile devices using browser developer tools.

Formal peer testing was not completed, so these findings are based on my own testing rather than independent user feedback.

The individual team filtering and saved team preference were implemented following the client's change request. This improvement makes it easier for parents to find relevant match information.
Implementation commit: https://github.com/Milan152217/lapuan-lepakot/commit/79efe31


## 3. Known Limitations and Future Improvements

- Connect the registration form to the club's email or registration system.
- Add official club photographs and branding materials when available.
- Collect feedback from parents, players and club representatives.
- Improve the website further based on actual user feedback.

## 4. Website and Source Code

- Website: https://milan152217.github.io/lapuan-lepakot/
- React version: https://milan152217.github.io/lapuan-lepakot/app/
- Source code: https://github.com/Milan152217/lapuan-lepakot

Thank you for the opportunity to develop this website for Lapuan Lepakot ry.

Best regards,  
Milan Devkota