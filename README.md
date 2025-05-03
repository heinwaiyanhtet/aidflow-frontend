
## you can click the dasboard to test


- [WebsiteLink]()




## Technologies Used

- [Vite](https://vitejs.dev/guide/)
- [HeroUI](https://heroui.com)
- [Tailwind CSS](https://tailwindcss.com)
- [Tailwind Variants](https://tailwind-variants.org)
- [TypeScript](https://www.typescriptlang.org)
- [Framer Motion](https://www.framer.com/motion)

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