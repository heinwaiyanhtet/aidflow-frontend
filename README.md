
## You may click the link below to access and test the dashboard:

- [WebsiteLink](http://ssg4ww4o0kscs8scw0cckokk.194.195.90.205.sslip.io/dashboard)




---



# 📋 Impact Tracker Dashboard – Frontend

This is the **frontend application** for the Impact Tracker Dashboard, a simple aid distribution tracking system designed for use by non-profits in developing countries like **Myanmar**. The app is designed with responsiveness, accessibility, and low-bandwidth performance in mind.

Users can:
- View a summary of distribution data.
- Add new aid distribution records.
- Group and visualize data using bar, line, or pie charts.

---


## 💻 Tech Stack

- **Framework:** React with TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** HeroUI (for dropdowns, tables, buttons)
- **Icons:** react-icons
- **Charting:** Chart.js / Recharts (based on implementation)
- **Data Fetching:** Native Fetch API
- **State Management:** React hooks
## How to Use

### Install dependencies

You can use one of them `npm`, `yarn`, `pnpm`, `bun`, Example using `npm`:

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

## Features

### Dashboard View

- Displays aid distribution summary in table and chart formats
- Grouping options: by township, aid type, or date
- Chart options: bar, line, and pie
- Responsive layout for mobile and desktop

### Add Record Form

- Inputs for date, township, aid type, and quantity
- Sends POST request to backend API
- Simple form validation and success feedback

### Context-Aware Design

#### Low Bandwidth Handling

- Optimized asset loading and minimal dependencies
- Loading states and error feedback for slow connections
- Fetches only necessary data

#### Mobile Friendly

- Responsive design using Tailwind's utility classes
- Mobile-first layout principles
- Touch-friendly UI elements

### AI UX & Future Integration (For Follow-up)

- Supports predicted need score integration (per township)
- Designed to show explanation tooltips for non-technical users
- Includes fallback handling for failed AI API requests

### Machine Readability

- Uses semantic HTML elements: `<table>`, `<thead>`, `<tbody>`, etc.
- Ready for enhancement with Schema.org structured data
- Includes accessible ARIA labels for screen readers
- Structured to support AI agent compatibility




### Custom Server Nginx Configuration

```

        server {
                root /usr/share/nginx/html;
                index index.html index.htm;

                location / {
                    try_files $uri /index.html;
                }

                location /dashboard {
                    try_files $uri /index.html;
                }

                # Optional: catch-all if you want everything else to go to index.html
                # location / {
                #     try_files $uri $uri/ /index.html;
                # }

                # Handle 404 errors with a custom page (only used if index.html is also missing)
                error_page 404 /404.html;
                location = /404.html {
                    root /usr/share/nginx/html;
                    internal;
                }

                # Handle server errors (50x)
                error_page 500 502 503 504 /50x.html;
                location = /50x.html {
                    root /usr/share/nginx/html;
                    internal;
                }
            }

```