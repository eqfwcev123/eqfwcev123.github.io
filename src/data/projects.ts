// src/data/projects.ts
export interface Project {
    title: string;
    description: string;
    technologies: string[];
    imgSrc?: string;
    slug: string;
    archived?: boolean;
    period?: string;
    role?: string[];
    hardProblem?: {
        title: string;
        problem: string;
        approach: string | string[];
        result: string;
    };
    details?: {
        overview?: string;
        challenges?: string[];
        solutions?: string[];
        outcome?: string | {
            status: string;
            currentMilestones: Array<{ title: string; status: string; details: string }>;
            upcomingMilestones: Array<{ title: string; description: string }>;
            targetCompletion: string;
        };
        gallery?: {
            src: string;
            caption: string;
            alt?: string;
        }[];
        technicalDetails?: {
            title: string;
            points: string[];
        }[];
        methodology?: {
            phase: string;
            description: string;
        }[];
        implementation?: {
            component: string;
            details: string;
        }[];
        links?: {
            title: string;
            url: string;
        }[];
    };
}

// Work Projects (First 4 projects)
export const workProjects: Project[] = [
    {
        title: 'Robot Fleet Management System',
        description: 'A web app for watching and controlling autonomous mobile robots. Robots send their state over MQTT using the VDA5050 protocol, and users see them on a floor map, send routes and manage maps.',
        technologies: ['Django', 'Flutter', 'MQTT', 'VDA5050', 'PostgreSQL', 'Redis', 'Riverpod', 'Python', 'Docker'],
        slug: 'robot-fleet-management',
        period: 'Mar 2026 – present',
        role: [
            'Django server: MQTT worker, VDA5050 messages, robot command queue',
            'Flutter web client: live floor map, route planner, map editor and alerts',
            'Robot simulator for testing with many robots',
            'Server setup: automatic restarts, health checks, releases with rollback and nightly backups'
        ],
        hardProblem: {
            title: 'Keeping a fleet working when robots disconnect or stop mid-route',
            problem: 'With several robots on one site, any of them can lose Wi-Fi in a dead spot, be stopped by a person or an obstacle, or reboot in the middle of a route. If the server does not notice, it keeps waiting for a robot that is gone, sends orders that never arrive, starts the next route from the wrong place, or leaves a task with a robot that will never finish it. One stuck robot then breaks the workflow for the rest of the fleet.',
            approach: [
                'Know right away when a robot is gone. The connection topic uses MQTT QoS 1 with the robot\'s last will message, so a dropped robot is reported as CONNECTION_BROKEN at once, and a heartbeat check marks a robot OFFLINE when its state messages stop. Both are pushed to every open screen.',
                'Make orders survive a drop. An order only counts as delivered when the robot reports it in its own state message. Until then it is sent again every 10 seconds, and after 3 tries it is marked failed with an alert. Tries are not counted while the robot is offline, and a cancel the robot missed is sent again when it reconnects.',
                'Recover from a stop. When a robot stops in the middle of a route, the operator can resume it from where it is now, with either the remaining waypoints or the whole route. After a cancel or failure, the next queued order starts from the robot\'s real position instead of where the old route would have ended.',
                'Keep group work moving. A route sent to a robot group goes to the nearest robot that is online, idle, on the right map and charged enough. If that robot fails before leaving its start point, the route goes back to waiting and another robot takes it, while the failed robot is skipped for 15 seconds. If it fails after leaving, the task is marked failed so nobody assumes it was done.',
                'Keep the server fast with many robots. All MQTT traffic runs in its own worker process, live positions stay in Redis, and PostgreSQL is written only when something important changes, such as a new order or status, or every few seconds.'
            ],
            result: 'A robot that drops off or stops no longer blocks the rest of the fleet. Operators see it at once, its orders are sent again or marked failed, and group routes it had not started go to another robot. This was tested end to end with the simulator running several robots.'
        },
        details: {
            overview: 'A system for running a fleet of autonomous mobile robots from the browser. Robots talk to the server through an MQTT broker using VDA5050. The server stores their state and sends it to the web app, where users see each robot on the floor map, plan routes, send commands and check alerts. Customers are set up as organizations with sites, robot groups and user roles, and a robot has to be claimed and paired before anyone can control it. I worked on the Django server, the Flutter web client and a robot simulator, and set up how the server is run and updated.',
            challenges: [
                'Handling state messages from many robots over MQTT without slowing down the API',
                'Following the VDA5050 rules for orders, instant actions and maps',
                'Robots working across several floors, each with its own map',
                'Orders that never reach the robot, and two people sending commands to the same robot',
                'Testing without enough real robots'
            ],
            solutions: [
                'Ran the MQTT handling in a separate worker process, used Redis for live state and an outgoing message queue, and pushed updates to the browser over WebSockets',
                'Wrote VDA5050 message classes and request validation that checks orders before they are sent',
                'Stored maps per robot group with versions, and added links between maps so a route can move to another floor',
                'Added a command queue per robot that resends an order every 10 seconds until the robot confirms it (up to 3 tries), and a lock so only one person edits a queue at a time',
                'Built a simulator that acts like VDA5050 robots, so the whole flow can be tested with many robots on one machine'
            ],
            technicalDetails: [
                {
                    title: 'Server',
                    points: [
                        'Django and Django REST Framework, split into modules for robots, maps, organizations, sign-in and alerts',
                        'paho-mqtt for robot messages, PostgreSQL for data, Redis for live state and caching',
                        'Sign-in with email verification and a one-time code, and five user roles',
                        'Shared order queue that several operators can edit live: a 30-second edit lock, a revision number that rejects changes made on an old copy, and updates pushed to every open screen over WebSockets',
                        'Outgoing MQTT messages go through a Redis stream and are removed only after the broker accepts them, so a worker restart loses nothing'
                    ]
                },
                {
                    title: 'Multi-robot task assignment',
                    points: [
                        'Routes can be sent to a robot group instead of one robot. The server picks a robot that is online, idle, on the same map and has enough battery, and chooses the nearest one',
                        'If no robot qualifies, the route waits and the operator sees why (for example, all robots busy or battery too low). It is sent as soon as a robot becomes free',
                        'Database row locks stop two routes from claiming the same robot at the same time',
                        'If a robot fails before leaving its start point, the route goes back to waiting and that robot is skipped for 15 seconds so another one can take it'
                    ]
                },
                {
                    title: 'Web client',
                    points: [
                        'Flutter web with Riverpod, go_router and freezed',
                        'Dashboard with a live floor map, robot pages, route planner, map editor and alerts'
                    ]
                },
                {
                    title: 'Simulator',
                    points: [
                        'Python app with a NiceGUI page that runs one or more fake robots over MQTT, including pairing, maps and alerts'
                    ]
                },
                {
                    title: 'Running the server',
                    points: [
                        'Web server and MQTT worker restart on their own if they stop',
                        'Health check every 5 minutes, release script with rollback, and nightly backups',
                        '151 automated tests with pytest'
                    ]
                }
            ],
            outcome: 'Running on an on-site server. Each step, from sign-in to a robot moving on the map, was tested with the simulator and written up in a user manual. Instant actions on real robots and email sending are still to do.\n\nNext: traffic control. Robots are assigned tasks automatically, but nothing yet stops two robots from heading into the same corridor or junction. The plan is to use VDA5050\'s released and unreleased parts of an order: the server keeps a reservation table of nodes and edges, and only releases the next part of a robot\'s route once that part is reserved for it, so the robot waits at its last released node until the way is clear. A wait-for graph between robots detects deadlocks, which are broken by re-planning the route of the robot with the newer task.'
        }
    },
    {
        title: 'SSDMS - Smart Sensor Data Management System',
        description: 'A Flutter dashboard for outdoor sensors. It shows sensor readings, where each sensor is on a map, and alerts when a reading goes outside its limits.',
        technologies: ['Flutter', 'Dart', 'Firebase'],
        imgSrc: '/ssdms-position.png',
        slug: 'ssdms',
        archived: true,
        details: {
            overview: 'SSDMS is a dashboard for sensors installed outdoors. Users can see the latest readings and trends, check where each sensor is on a map, and get alerts when a reading is abnormal. It runs on web and mobile and supports English and Chinese.',
            challenges: [
                'Showing data from many sensors at once without the UI getting slow or confusing',
                'Alerting users when a reading is abnormal',
                'One codebase for both web and mobile screen sizes',
                'Supporting more than one language'
            ],
            solutions: [
                'Used the Provider pattern for state, with models, views and services kept separate',
                'Built a set of reusable widgets and layouts that adapt to the screen size',
                'Added alert thresholds that users can set, and an alert page',
                'Added English and Chinese with ARB files, switchable without restarting the app'
            ],
            technicalDetails: [
                {
                    title: 'App',
                    points: [
                        'Flutter for web and mobile, Provider for state',
                        'Sensor location view with status markers on the map',
                        'Light and dark themes, and data export'
                    ]
                },
                {
                    title: 'Backend',
                    points: [
                        'Firebase for sign-in and syncing sensor data'
                    ]
                }
            ],
            outcome: 'Delivered and used to monitor outdoor sensors across several locations, with readings, locations and alerts in one place.',
            gallery: [
                {
                    src: '/ssdms-position.png',
                    caption: 'Sensor locations on the map with their status',
                    alt: 'SSDMS sensor position page'
                },
                {
                    src: '/ssdms-sensor.png',
                    caption: 'Sensor readings and trends',
                    alt: 'SSDMS sensor data page'
                },
                {
                    src: '/ssdms-alert.png',
                    caption: 'Alerts for abnormal readings and alert settings',
                    alt: 'SSDMS alert page'
                }
            ]
        }
    },
    {
        title: 'Autonomous Defect Inspection System',
        description: 'A computer vision system that checks crushed concrete test cubes. It uses Mask R-CNN to find the cube and OpenCV to check the cracks and broken edges.',
        technologies: ['Python', 'OpenCV', 'Mask R-CNN', 'PyTorch', 'ArUco'],
        imgSrc: '/defect.jpg',
        slug: 'autonomous-defect-inspection',
        period: '2024',
        role: [
            'Built the Mask R-CNN model that extracts the outline of the crushed cube',
            'Combined images from 3 cameras, each showing 2 edges of the cube, into the outline of all 4 edges',
            'Wrote the pass or fail check using OpenCV convexity defects',
            'Prepared the data and wrote the image post-processing'
        ],
        hardProblem: {
            title: 'Inspecting crushed cubes reliably with cameras next to the press',
            problem: 'Every cube breaks differently, so there is no fixed shape to compare against. The images were noisy at first because the result depends a lot on lighting. On top of that, pieces of concrete sometimes fly off when a cube is crushed and hit a camera, which turns it slightly. After that, every measurement is taken from the wrong angle without anyone noticing.',
            approach: [
                'Three cameras film the cube from different positions, and each image shows 2 of its edges. Mask R-CNN extracts the cube\'s outline in each image, and together the 3 images give the outline of all 4 edges, while the press, the background and debris are ignored.',
                'Cleaned up the image with blurring, erosion, dilation and thresholding to remove as much of the lighting noise as possible before measuring anything.',
                'Turned the inspector\'s rule into a measurement: a cube passes when all 4 edges broke the same way. For each edge, OpenCV convexity defects give the depth of every dent between the outline and its convex hull. If one edge\'s dents differ too much from the others, the cube fails.',
                'Put ArUco markers on the walls around the press. Before each inspection the system checks where the markers appear in the frame, so it can tell when the camera has been knocked and its angle has changed, instead of judging a cube from a tilted view.'
            ],
            result: 'Inspection time went from about 40 seconds to about 10 seconds per cube, a knocked camera is caught instead of giving wrong results, and the project received a Certificate of Merit.'
        },
        details: {
            overview: 'Concrete cubes are crushed in a press to test their strength, and an inspector then checks whether the cracks are spread evenly and how badly the edges broke. This system does that check with 3 cameras. Mask R-CNN extracts the outline of the cube, and OpenCV convexity defects measure how deep each edge broke. The cube passes when all 4 edges are about the same, and fails when one is different.',
            challenges: [
                'Finding the cube in a live camera feed under different lighting',
                'Deciding whether the cracks are even across the faces of the cube',
                'Measuring how deep the edges broke',
                'Removing noise from the images',
                'Pieces of concrete hitting the camera and changing its angle'
            ],
            solutions: [
                'Used Mask R-CNN to detect and segment the cube',
                'Cleaned up the images with blurring, erosion and dilation, and thresholding',
                'Used convexity defects on the contour to measure edge damage',
                'Compared contours between faces to check how even the cracks are, then applied thresholds for pass or fail',
                'Put ArUco markers on the walls and checked their position in the frame to detect when the camera had been knocked'
            ],
            outcome: 'Inspection time went from about 40 seconds to about 10 seconds per cube. The project received a Certificate of Merit from a Hong Kong institution.',
            gallery: [
                {
                    src: '/defect.jpg',
                    caption: 'Cube outline extracted from one camera with Mask R-CNN',
                    alt: 'Concrete cube detected in the camera feed'
                },
                {
                    src: '/defect-detail-1.jpg',
                    caption: 'Measuring edge damage',
                    alt: 'Concrete cube edge damage analysis'
                },
                {
                    src: '/defect-detail-2.jpg',
                    caption: 'Checking the crack pattern with contours',
                    alt: 'Crack pattern analysis'
                },
                {
                    src: '/defect-detail-3.jpg',
                    caption: 'Certificate of Merit',
                    alt: 'Certificate of Merit'
                }
            ]
        }
    },
    {
        title: 'Smart Traffic Control System',
        description: 'A backend that changes traffic light timing based on vehicles and pedestrians detected by cameras.',
        technologies: ['Node.js', 'Express.js', 'WebSocket'],
        imgSrc: '/traffic.jpg',
        slug: 'smart-traffic-control',
        archived: true,
        details: {
            overview: 'Cameras at the junction detect vehicles and pedestrians. I built the Node.js backend that takes these detection results and tells the traffic controller how to adjust the signals, for example skipping the pedestrian phase when nobody is waiting. If something goes wrong, the junction falls back to its normal local control.',
            challenges: [
                'Detection results getting lost between the AI system and the backend',
                'Making sure a failure never leaves the junction in an unsafe state',
                'Switching cleanly between smart control and local control'
            ],
            solutions: [
                'Moved from WebSocket to request and response, which stopped the data loss we were seeing',
                'Added a fallback that switches the junction to local control when the system fails',
                'Built an alert simulator to test how the system handles errors'
            ],
            technicalDetails: [
                {
                    title: 'Features',
                    points: [
                        'Signal timing based on detected demand',
                        'Skips the pedestrian phase when no one is waiting',
                        'Automatic switch to local control on errors'
                    ]
                },
                {
                    title: 'Backend',
                    points: [
                        'Node.js and Express with a REST API for detection results',
                        'Alert handling and an alert simulator for testing'
                    ]
                }
            ],
            outcome: 'Moving to request and response reduced data loss, and the fallback and alert simulator made errors easier to catch and recover from.',
            gallery: []
        }
    },
    {
        title: 'Color Change Detection System',
        description: 'Uses camera images to spot changes in water color near construction sites, as an early sign of pollution.',
        technologies: ['Python', 'OpenCV', 'NumPy', 'Multithreading', 'docker'],
        imgSrc: '/water.jpg',
        slug: 'color-change-detection',
        archived: true,
        details: {
            overview: 'Cameras watch rivers and ponds near construction sites. The system compares each new image with recent reference images in the LAB color space and flags changes in water color that could mean pollution. Several camera streams are processed at the same time.',
            challenges: [
                'Small color changes being hidden by changes in sunlight',
                'Telling day and night images apart before comparing them',
                'Processing several camera streams at once'
            ],
            solutions: [
                'Compared colors with the CIE 2000 (ΔE2000) formula in LAB space, giving more weight to the A and B channels than to brightness',
                'Kept reference images taken every 10 minutes to compare against',
                'Added histogram comparison as a second check',
                'Used a thread pool so each camera stream is processed in parallel'
            ],
            outcome: 'The system can pick up water color changes while ignoring most changes caused by lighting.',
            gallery: [
                {
                    src: '/color-detection-1.jpg',
                    caption: 'Comparing water color between images',
                    alt: 'LAB color comparison'
                },
                {
                    src: '/water.jpg',
                    caption: 'Color data from each image, checked with histogram comparison',
                    alt: 'Reference image comparison'
                },
            ],
        }
    },
    {
        title: 'IBB Beacon Scanning - Smart Crossing Assistant',
        description: 'A mobile app that warns visually impaired people about approaching cars at zebra crossings, using Bluetooth beacons on lamp posts and camera-based vehicle detection.',
        technologies: ['Flutter', 'Dart'],
        imgSrc: undefined, // Will use accessibility icon in component
        slug: 'ibb-beacon-scanning',
        archived: true,
        details: {
            overview: 'Bluetooth beacons are fixed to lamp posts at zebra crossings, and cameras detect cars coming toward the crossing. When a user with the app gets near a crossing, the app picks up the beacon and plays sound and vibration alerts when a car is approaching.',
            challenges: [
                'Beacons close to each other interfering with one another',
                'Detecting beacons reliably outdoors',
                'Scanning in the background without draining the battery',
                'Making the app usable for people who cannot see the screen'
            ],
            solutions: [
                'Adjusted the beacons\' signal strength and direction to reduce interference',
                'Wrote native Swift code for iBeacon scanning on iOS and connected it to Flutter with method channels',
                'Scheduled scanning in the background and handled location and notification permissions',
                'Used different sounds and vibration for different alerts'
            ],
            technicalDetails: [
                {
                    title: 'App',
                    points: [
                        'Flutter with GetX for state',
                        'Native Swift for beacon and Bluetooth scanning on iOS',
                        'Encrypted local storage (AES) for beacon settings'
                    ]
                }
            ],
            outcome: 'The app was deployed and gives audio alerts when a car approaches. Tuning the beacon signals fixed the interference we had at the start.',
            gallery: []
        }
    }
];

// Side Projects (Remaining projects)
export const sideProjects: Project[] = [
    {
        title: 'Emendor',
        description: 'A Chrome extension that captures part of a web page as an image plus its text in Markdown, ready to paste into an AI chat. Emails, phone numbers and API keys are blacked out before you copy.',
        technologies: ['TypeScript', 'React', 'Next.js', 'Supabase', 'PostgreSQL', 'Vercel', 'WXT', 'Tailwind CSS', 'Gemini API', 'Playwright'],
        imgSrc: '/emendor-editor.webp',
        slug: 'emendor',
        period: 'Nov 2026 – present',
        role: [
            'Built it alone: the Chrome extension, the website, the backend and the tests',
            'Capture modes, the editor and automatic hiding of personal data',
            'Supabase schema, Google sign-in and the Stripe webhook',
            'Deployment on Vercel and the Chrome Web Store release'
        ],
        hardProblem: {
            title: 'Hiding secrets in both the image and the text',
            problem: 'A capture goes straight into an AI chat, so anything private on the page goes with it. Emails, phone numbers, card numbers and API keys have to be hidden in the Markdown and in the image, and the black boxes have to sit exactly on the right words.',
            approach: 'The extension walks the visible text inside the selected area and finds sensitive values with pattern matching. For each match it uses a DOM Range to get the exact boxes where the text is drawn on screen, clips them to the selection and blacks them out in the image, while the same values are removed from the Markdown. Input fields are covered as a whole, since their text is not in the page\'s text nodes. A manual redact tool and undo cover anything detection misses.',
            result: 'Secrets are hidden before anything is copied, with nothing sent to a server.'
        },
        details: {
            links: [
                {
                    title: 'Website',
                    url: 'https://emendor.app'
                }
            ],
            overview: 'When you ask an AI chat about something on a web page, a screenshot loses the text and copy-paste loses the layout. Emendor gives you both. You select part of the page and get an image of it along with the page\'s text as Markdown, so the AI can read the real numbers instead of guessing from pixels. Before anything is copied, emails, phone numbers, card numbers and API keys are found and blacked out in both the image and the text. Everything happens in the browser and no account is needed.',
            challenges: [
                'Getting text that matches what is in the image, including headings, lists and tables',
                'Selecting the right part of a page quickly',
                'Long pages that do not fit on one screen',
                'Keeping secrets out of what gets pasted',
                'Pages where the text is not in the DOM, like charts and canvas apps'
            ],
            solutions: [
                'Read the text from the page elements inside the selected area and turned it into Markdown',
                'Added three ways to select: drag a box, draw a circle, or click an element and use the arrow keys to widen or narrow it',
                'Added a scrolling-page mode that captures a long page as several images in order',
                'Detected emails, phone numbers, card numbers and API keys in the text and covered them in both the image and the Markdown, with a manual redact tool and undo',
                'Added an optional "Read text" button that sends the image to Google\'s Gemini with the user\'s own API key, which stays in the browser'
            ],
            technicalDetails: [
                {
                    title: 'Extension',
                    points: [
                        'Built with WXT and React, with a content script for the capture toolbar and editor',
                        'Editor with crop, redact, undo and redo, and separate copy buttons for the image and the text',
                        'Keyboard shortcut Ctrl+Shift+X to start a capture'
                    ]
                },
                {
                    title: 'Deployment',
                    points: [
                        'pnpm monorepo with the extension, the Next.js website and a shared package',
                        'Website on Vercel, with a daily Vercel cron job that deletes expired shared links and their images',
                        'Supabase for PostgreSQL, sign-in and file storage, with the schema kept as SQL migrations in the repo',
                        'Local development runs the Supabase stack in Docker'
                    ]
                },
                {
                    title: 'Accounts and billing (built, switched off for the first release)',
                    points: [
                        'Google sign-in with OAuth through Supabase, plus sign-in by an emailed link',
                        'Stripe subscriptions with a webhook that checks the Stripe signature, keeps the user\'s plan in sync on subscription changes, and returns an error on failure so Stripe sends the event again',
                        'Shareable links for captures, limited to 20 per user every 30 days'
                    ]
                },
                {
                    title: 'Testing',
                    points: [
                        'Unit tests with Vitest and end-to-end tests with Playwright, which also generate the store screenshots'
                    ]
                }
            ],
            outcome: 'The website is live at emendor.app, and the first version of the extension is being prepared for the Chrome Web Store.',
            gallery: [
                {
                    src: '/emendor-editor.webp',
                    caption: 'Editor with the captured image, hidden secrets and the Markdown that will be pasted',
                    alt: 'Emendor editor'
                },
                {
                    src: '/emendor-circle.webp',
                    caption: 'Circle mode: draw a loop around the part the AI should see',
                    alt: 'Circle selection on a page'
                },
                {
                    src: '/emendor-element.webp',
                    caption: 'Element mode: click a part of the page to select it',
                    alt: 'Element selection on a page'
                },
                {
                    src: '/emendor-popup.webp',
                    caption: 'Popup with the capture modes, the personal data switch and the Gemini key',
                    alt: 'Emendor popup'
                }
            ]
        }
    },
    {
        title: 'Stratyix - Algorithmic Trading & Stock Analysis Platform',
        description: 'A trading app where users build crypto strategies without code and backtest them on real Binance data, with results streamed live. The whole backend runs on one 2 GB server.',
        technologies: ['Next.js', 'NestJS', 'Python', 'FastAPI', 'MongoDB Atlas', 'Redis', 'Docker', 'AWS Lightsail', 'Vercel', 'Caddy', 'Socket.IO'],
        imgSrc: '/stratyix_dashboard.png',
        slug: 'crypto-backtesting',
        period: 'Dec 2025 – Jan 2026 (first version in 2024)',
        role: [
            'Started in 2024 with a friend, who wrote the first backtest engine and strategies',
            'I built the Next.js client, the NestJS API, Binance data ingestion and the stock service',
            'Reworked the backtest engine: vectorized calculations, strategy optimization and the Redis worker',
            'Set up the deployment on AWS Lightsail, MongoDB Atlas and Vercel'
        ],
        hardProblem: {
            title: 'Keeping the Binance candle history complete',
            problem: 'Backtests need an unbroken history of 1-minute candles. When the server restarted or the Binance WebSocket dropped, minutes went missing without any error. Some gaps were hidden behind newer candles from the live stream, so checking only the latest stored candle did not find them.',
            approach: 'The WebSocket reconnects with exponential backoff. On start, a gap scan walks every stored candle time in the backfill window, lists each missing range and refills it page by page from the Binance REST API. If Binance bans the IP for too many requests, the backfill stops instead of making the ban longer.',
            result: 'The candle history recovers on its own after restarts and outages, so backtests run on complete data.'
        },
        details: {
            links: [
                {
                    title: "Live Application",
                    url: 'https://www.stratyix.com/app'
                },
                {
                    title: "Api Server Repository",
                    url: 'https://github.com/ggomruk/ggomruk_api_server'
                },
                {
                    title: "Web Client Repository",
                    url: 'https://github.com/ggomruk/client'
                }
            ],
            overview: 'Stratyix lets traders design a strategy, run it against historical Binance market data, and watch the results arrive in real time. Users pick an algorithm (SMA, MACD, RSI, Bollinger Bands, Stochastic Oscillator or a volatility-based strategy), tune its parameters, and launch a backtest; return, Sharpe ratio, max drawdown and win rate stream back over WebSockets, and past runs can be compared side by side. The platform is now being extended from crypto into stocks: a separate stock-analysis service, merged in from an earlier project, will help signed-in users judge whether a stock is worth buying. The whole backend runs on one 2 GB AWS Lightsail instance with MongoDB Atlas, and the frontend is served from Vercel.',
            challenges: [
                'Running an API server, a Python backtesting engine, a stock-analysis service and Redis together on a 2 GB server without running out of memory',
                'Backtests on minute-level data are CPU-heavy and far too slow to run inside an HTTP request',
                'Ingesting a continuous 1-minute candle stream from Binance without silent gaps after restarts or outages',
                'Merging a second codebase (a Python stock-analysis tool) into a TypeScript platform without exposing it publicly or duplicating authentication',
                'Keeping paid AI and market-data API usage bounded per user so one account cannot run up the bill',
                'Serving an HTTPS frontend on Vercel that talks to an API on a self-managed server',
                'Keeping metrics consistent across services written in different languages'
            ],
            solutions: [
                'Gave every container a hard memory cap (about 1.3 GB in total plus a 2 GB swapfile) and moved MongoDB to Atlas to free memory on the box',
                'Moved backtests off the request path: the API publishes a task to Redis Pub/Sub, a Python worker runs it with vectorized NumPy/pandas, and the result is pushed to the browser over Socket.IO',
                'Reconnected the Binance WebSocket with exponential backoff (1s doubling up to 60s, at most 10 tries), merged market ingestion into the API and wrote a gap-scan backfill that finds every missing minute, including holes hidden behind live data, and refills them page by page from Binance',
                'Kept the stock service on the internal Docker network only; the NestJS API is its gateway, checking the user\'s JWT, forwarding an allow-listed set of headers, blocking path traversal and signing each call with a shared internal secret',
                'Added per-user daily quotas in Redis (atomic INCR + EXPIREAT) that fail closed when Redis is unavailable',
                'Put Caddy in front of the API for automatic TLS so the Vercel client calls it over HTTPS, with no other public ports',
                'Standardized the API response envelope and normalized metrics to percentages at a single boundary'
            ],
            technicalDetails: [
                {
                    title: 'Deployment',
                    points: [
                        'Frontend on Vercel',
                        'Backend on one 2 GB AWS Lightsail instance: API, backtest worker, stock service, Redis and Caddy in one Docker Compose stack',
                        'Caddy is the only public entry point and gets TLS certificates from Let\'s Encrypt; the other services stay on an internal Docker network',
                        'MongoDB Atlas as the database, reachable only from the server\'s static IP',
                        'Memory limits on every container, healthchecks, ordered startup and log rotation',
                        'Each container gets only the environment variables it needs',
                        'GitHub Actions runs lint and build checks; 84 API unit tests (Jest) and 30 stock service tests (pytest)'
                    ]
                },
                {
                    title: 'System Architecture',
                    points: [
                        'Client: Next.js 16 / React 19 on Vercel, with TradingView Lightweight Charts for candles and indicators',
                        'API Server: NestJS 11 with JWT, rate limiting, a Socket.IO gateway and Swagger docs',
                        'Google OAuth 2.0 sign-in with Passport; after the redirect the token is handed over in an httpOnly cookie and exchanged for a JWT, so it never appears in the URL',
                        'SEC rate-limit errors in the stock service are marked as retryable and returned as 429 instead of 502',
                        'Analytics Engine: Python worker consuming Redis Pub/Sub tasks with configurable concurrency',
                        'Stock Service: FastAPI on Python 3.13, reachable only from the API and protected by an internal secret',
                        'Data: MongoDB Atlas for candles, backtests and results; Redis for the task queue, Pub/Sub, caches and quotas'
                    ]
                },
                {
                    title: 'Backtesting Engine',
                    points: [
                        'Vectorized strategies with per-trade transaction costs and leverage',
                        'Computes cumulative return, CAGR, annualized mean and volatility, Sharpe ratio, max drawdown and trade-level win rate',
                        'Strategy comparison ranks every metric in the right direction (higher return is better, smaller drawdown is better) and picks the best overall strategy'
                    ]
                },
                {
                    title: 'Features',
                    points: [
                        'Strategy Builder: a four-step wizard (strategy, parameters, simulation settings, results)',
                        'Live price chart with 1-minute to 1-day timeframes and pair search',
                        'Backtest history with search, status filters and a detailed results view',
                        'Strategy comparison across return, Sharpe, drawdown, profit factor, win rate and trade count, with CSV export',
                        'Price alerts with real-time notifications'
                    ]
                },
            ],
            methodology: [
                {
                    phase: 'Architecture Design',
                    description: 'Separated heavy computation from user interaction with an event-driven, multi-service design'
                },
                {
                    phase: 'Core Engine Development',
                    description: 'Built the vectorized backtesting engine in Python for performance'
                },
                {
                    phase: 'Integration',
                    description: 'Connected the services through Redis and built the NestJS API layer and WebSocket gateway'
                },
                {
                    phase: 'Consolidation for a Small Server',
                    description: 'Merged the data server into the API, moved MongoDB to Atlas and capped memory so the whole backend fits on 2 GB'
                },
                {
                    phase: 'Stock Analysis Integration',
                    description: 'Brought in the stock-analysis service behind the authenticated API gateway with per-user quotas'
                }
            ],
            outcome: {
                status: 'In Progress',
                currentMilestones: [
                    {
                        title: 'Crypto Backtesting',
                        status: 'Completed',
                        details: 'Strategy builder, live charting, backtest history, comparison and price alerts'
                    },
                    {
                        title: 'Production Infrastructure',
                        status: 'Completed',
                        details: 'TLS, memory-capped containers, healthchecks and gap-free market data ingestion on a 2 GB server'
                    },
                    {
                        title: 'Stock Service Integration',
                        status: 'Completed',
                        details: 'Stock-analysis service running privately behind the authenticated API gateway with per-user quotas'
                    }
                ],
                upcomingMilestones: [
                    {
                        title: 'AI Stock Analysis',
                        description: 'A stock analysis page with AI-generated Favorable / Neutral / Unfavorable assessments (Claude Haiku), shown with an investment disclaimer.'
                    },
                    {
                        title: 'Telegram Market Digest',
                        description: 'A per-user Telegram bot delivering summarized live market updates.'
                    },
                    {
                        title: 'Advanced Strategy Optimizer',
                        description: 'Genetic-algorithm optimization and walk-forward analysis to find robust parameters across market conditions.'
                    },
                    {
                        title: 'On-chain Analysis',
                        description: 'Whale-transaction tracking and exchange-flow analysis for BTC and ETH.'
                    }
                ],
                targetCompletion: 'Stock analysis in active development'
            },
            implementation: [
                {
                    component: 'Analytics Service',
                    details: 'Python worker running vectorized backtests on market data from MongoDB'
                },
                {
                    component: 'API Server',
                    details: 'NestJS application for authentication, strategy management, market ingestion and the stock gateway'
                },
                {
                    component: 'Stock Service',
                    details: 'FastAPI service for stock analysis, reachable only from the API'
                },
                {
                    component: 'Message Broker',
                    details: 'Redis for Pub/Sub messaging, caching and per-user quotas'
                },
                {
                    component: 'Frontend Client',
                    details: 'Next.js application with the strategy builder, charts and analytics dashboards'
                }
            ],
            gallery: [
                {
                    src: '/stratyix_dashboard.png',
                    caption: 'Performance analytics dashboard showing equity curve, monthly returns, and key metrics',
                    alt: 'Stratyix analytics dashboard'
                },
                {
                    src: '/stratyix_chart.png',
                    caption: 'Interactive price chart with technical indicators and trade execution markers',
                    alt: 'Strategy price chart visualization'
                },
                {
                    src: '/stratyix_history.png',
                    caption: 'Detailed trade history log with profit/loss analysis',
                    alt: 'Trade history table'
                },
                {
                    src: '/stratyix_compare.png',
                    caption: 'Strategy comparison tool allowing side-by-side performance evaluation',
                    alt: 'Strategy comparison view'
                }
            ]
        }
    },
    {
        title: 'Solva',
        description: 'A Q&A app where users put a cash reward on a question, verified experts answer, and the asker picks the best answer.',
        technologies: ['Flutter', 'Dart', 'Firebase', 'BLoC'],
        imgSrc: '/solva-home.png',
        slug: 'solva',
        details: {
            overview: 'In Solva, a user posts a question with a reward and a time limit. Only verified experts can answer, and answers stay hidden until the time is up so experts can\'t copy each other. The asker then picks the best answer, which gets the reward.',
            challenges: [
                'Holding the reward until the asker picks an answer',
                'Checking that experts are who they say they are',
                'Hiding answers until the question closes',
                'Chat between users and experts'
            ],
            solutions: [
                'Held the reward until the question was closed, then paid it to the chosen answer',
                'Added an expert application with document upload and approval',
                'Closed questions automatically at the deadline and showed the answers after that',
                'Let one account switch between user and expert mode',
                'Added chat, tags for questions and a clip (bookmark) feature'
            ],
            outcome: {
                status: 'Completed',
                currentMilestones: [
                    {
                        title: 'Q&A and rewards',
                        status: 'Completed',
                        details: 'Questions with rewards and time limits, expert answers and best-answer selection'
                    },
                    {
                        title: 'App screens',
                        status: 'Completed',
                        details: 'Home, question creation, clips, chat and profile'
                    },
                    {
                        title: 'Expert verification',
                        status: 'Completed',
                        details: 'Application with document upload and approval'
                    },
                    {
                        title: 'Payments',
                        status: 'Completed',
                        details: 'In-app purchases and expert payouts'
                    }
                ],
                upcomingMilestones: [
                    {
                        title: 'Statistics',
                        description: 'Stats for users and experts on their questions and answers'
                    },
                    {
                        title: 'Recommendations',
                        description: 'Suggest related questions and experts'
                    }
                ],
                targetCompletion: 'First version completed'
            },
            technicalDetails: [
                {
                    title: 'App structure',
                    points: [
                        'Flutter with BLoC for state, split into data, business logic and UI layers',
                        'Sign-in with Google, Apple, Kakao and Naver'
                    ]
                },
                {
                    title: 'Features',
                    points: [
                        'Real-time chat with Supabase, loading 20 messages at a time, with image compression and push notifications',
                        'In-app purchases with receipt checks, and expert earnings after fees'
                    ]
                },
                {
                    title: 'Performance',
                    points: [
                        'Caching for questions (refreshed every 5 minutes), chats, clips and profiles',
                        'Loading data ahead of time, which cut loading times by about 20%'
                    ]
                },
                {
                    title: 'Backend',
                    points: [
                        'Supabase database with real-time updates',
                        'Firebase for analytics, crash reports and push notifications',
                        'Cloud functions for notifications, image processing and payment webhooks'
                    ]
                }
            ],
            gallery: [
                {
                    src: '/solva-home.png',
                    caption: 'Home page with questions grouped by tag',
                    alt: 'Solva home page'
                },
                {
                    src: '/solva-post.png',
                    caption: 'Question page with the reward and answers',
                    alt: 'Question detail page'
                },
                {
                    src: '/solva-comment.png',
                    caption: 'Answers shown after the question closes',
                    alt: 'Answer section'
                },
                {
                    src: '/solva-clip.png',
                    caption: 'Saved questions and articles',
                    alt: 'Clip page'
                },
                {
                    src: '/solva-chat.png',
                    caption: 'Chat between a user and an expert',
                    alt: 'Chat page'
                },
                {
                    src: '/solva-profile.png',
                    caption: 'Profile with switching between user and expert mode',
                    alt: 'Profile page'
                }
            ],
            links: []
        }
    }
];

// Combined export for backward compatibility
export const projects: Project[] = [...workProjects, ...sideProjects];