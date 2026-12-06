// OpenAPI 3 description of the HikeMate API, served at /api/docs (Swagger UI)
// and /api/docs/openapi.json. Kept by hand next to the routes it describes.

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema) => ({ 'application/json': { schema } });
const dataOf = (schema) => ({ type: 'object', properties: { data: schema } });
const errorResponse = (description) => ({ description, content: json(ref('Error')) });

const trailIdParam = {
  name: 'idOrSlug',
  in: 'path',
  required: true,
  description: 'Trail id or slug, e.g. `kalsubai`',
  schema: { type: 'string' },
};
const authErrors = {
  401: errorResponse('Missing, invalid or expired Firebase ID token'),
  503: errorResponse('Authentication is not configured on the server'),
};
const secured = [{ firebase: [] }];

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'HikeMate API',
    version: '1.0.0',
    description:
      'REST API for HikeMate: discover trails, check the 7-day hike-ability forecast, log hikes and track progress. ' +
      'Protected endpoints need a Firebase ID token: `Authorization: Bearer <token>`. ' +
      'Every error uses the same shape: `{ "error": { "code", "message", "details"? } }`.',
  },
  servers: [{ url: '/' }],
  tags: [
    { name: 'Health' },
    { name: 'Trails' },
    { name: 'Reviews' },
    { name: 'Hikes' },
    { name: 'Wishlist' },
    { name: 'Me' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Service and database status',
        responses: {
          200: { description: 'Healthy', content: json(ref('Health')) },
          503: { description: 'Database disconnected', content: json(ref('Health')) },
        },
      },
    },
    '/api/v1/trails': {
      get: {
        tags: ['Trails'],
        summary: 'Search, filter, sort and paginate trails',
        parameters: [
          {
            name: 'q',
            in: 'query',
            schema: { type: 'string', maxLength: 60 },
            description: 'Matches name, region or state',
          },
          {
            name: 'difficulty',
            in: 'query',
            schema: { type: 'string' },
            description: 'Comma list of Easy, Moderate, Hard',
          },
          {
            name: 'state',
            in: 'query',
            schema: { type: 'string' },
            description: 'Exact state name, e.g. Uttarakhand',
          },
          {
            name: 'season',
            in: 'query',
            schema: { type: 'string', enum: ['Monsoon', 'Winter', 'Summer'] },
          },
          { name: 'minKm', in: 'query', schema: { type: 'number', minimum: 0 } },
          { name: 'maxKm', in: 'query', schema: { type: 'number', minimum: 0 } },
          {
            name: 'sort',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['name', 'distance', '-distance', 'elevation', 'rating'],
              default: 'name',
            },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 12 },
          },
        ],
        responses: {
          200: {
            description: 'A page of trails',
            content: json({
              type: 'object',
              properties: {
                data: { type: 'array', items: ref('Trail') },
                pagination: ref('Pagination'),
              },
            }),
          },
          400: errorResponse('Invalid query'),
        },
      },
    },
    '/api/v1/trails/states': {
      get: {
        tags: ['Trails'],
        summary: 'All states that have trails, for the state filter',
        responses: {
          200: {
            description: 'State names',
            content: json(dataOf({ type: 'array', items: { type: 'string' } })),
          },
        },
      },
    },
    '/api/v1/trails/{idOrSlug}': {
      get: {
        tags: ['Trails'],
        summary: 'One trail',
        parameters: [trailIdParam],
        responses: {
          200: { description: 'The trail', content: json(dataOf(ref('Trail'))) },
          404: errorResponse('Trail not found'),
        },
      },
    },
    '/api/v1/trails/{idOrSlug}/weather': {
      get: {
        tags: ['Trails'],
        summary: '7-day forecast with hike-ability scores (cached 10 minutes)',
        parameters: [trailIdParam],
        responses: {
          200: { description: 'Forecast', content: json(dataOf(ref('Weather'))) },
          404: errorResponse('Trail not found'),
          502: errorResponse('Open-Meteo is unavailable (code WEATHER_UNAVAILABLE)'),
        },
      },
    },
    '/api/v1/trails/{idOrSlug}/reviews': {
      get: {
        tags: ['Reviews'],
        summary: 'Reviews for a trail (newest first). With a token, your review is marked isMine.',
        parameters: [trailIdParam],
        responses: {
          200: {
            description: 'Reviews and rating summary',
            content: json({
              type: 'object',
              properties: {
                data: { type: 'array', items: ref('Review') },
                summary: {
                  type: 'object',
                  properties: { ratingAvg: { type: 'number' }, ratingCount: { type: 'integer' } },
                },
              },
            }),
          },
          404: errorResponse('Trail not found'),
        },
      },
      post: {
        tags: ['Reviews'],
        summary: 'Write your review (one per trail)',
        security: secured,
        parameters: [trailIdParam],
        requestBody: { required: true, content: json(ref('ReviewInput')) },
        responses: {
          201: { description: 'Created', content: json(dataOf(ref('Review'))) },
          400: errorResponse('Invalid body'),
          409: errorResponse('You already reviewed this trail'),
          ...authErrors,
        },
      },
      patch: {
        tags: ['Reviews'],
        summary: 'Edit your review',
        security: secured,
        parameters: [trailIdParam],
        requestBody: { required: true, content: json(ref('ReviewInput')) },
        responses: {
          200: { description: 'Updated', content: json(dataOf(ref('Review'))) },
          404: errorResponse('No review to edit'),
          ...authErrors,
        },
      },
      delete: {
        tags: ['Reviews'],
        summary: 'Delete your review',
        security: secured,
        parameters: [trailIdParam],
        responses: {
          204: { description: 'Deleted' },
          404: errorResponse('No review to delete'),
          ...authErrors,
        },
      },
    },
    '/api/v1/hikes': {
      get: {
        tags: ['Hikes'],
        summary: 'Your completed hikes, newest first',
        security: secured,
        responses: {
          200: {
            description: 'Hikes',
            content: json(dataOf({ type: 'array', items: ref('Hike') })),
          },
          ...authErrors,
        },
      },
      post: {
        tags: ['Hikes'],
        summary: 'Log a completed hike',
        security: secured,
        requestBody: { required: true, content: json(ref('HikeInput')) },
        responses: {
          201: { description: 'Created', content: json(dataOf(ref('Hike'))) },
          400: errorResponse('Invalid body'),
          404: errorResponse('Trail not found'),
          ...authErrors,
        },
      },
    },
    '/api/v1/hikes/stats': {
      get: {
        tags: ['Hikes'],
        summary: 'Your progress statistics, records and badges',
        security: secured,
        responses: {
          200: { description: 'Stats', content: json(dataOf(ref('Stats'))) },
          ...authErrors,
        },
      },
    },
    '/api/v1/hikes/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      patch: {
        tags: ['Hikes'],
        summary: 'Edit one of your hikes',
        security: secured,
        requestBody: { required: true, content: json(ref('HikeUpdate')) },
        responses: {
          200: { description: 'Updated', content: json(dataOf(ref('Hike'))) },
          404: errorResponse('Hike not found'),
          ...authErrors,
        },
      },
      delete: {
        tags: ['Hikes'],
        summary: 'Delete one of your hikes',
        security: secured,
        responses: {
          204: { description: 'Deleted' },
          404: errorResponse('Hike not found'),
          ...authErrors,
        },
      },
    },
    '/api/v1/wishlist': {
      get: {
        tags: ['Wishlist'],
        summary: 'Your saved trails',
        security: secured,
        responses: {
          200: {
            description: 'Wishlist',
            content: json(dataOf({ type: 'array', items: ref('WishlistItem') })),
          },
          ...authErrors,
        },
      },
      post: {
        tags: ['Wishlist'],
        summary: 'Save a trail (200 if it was already saved)',
        security: secured,
        requestBody: {
          required: true,
          content: json({
            type: 'object',
            required: ['trailId'],
            properties: { trailId: { type: 'string' } },
          }),
        },
        responses: {
          201: { description: 'Saved' },
          200: { description: 'Already saved' },
          404: errorResponse('Trail not found'),
          ...authErrors,
        },
      },
    },
    '/api/v1/wishlist/{trailId}': {
      delete: {
        tags: ['Wishlist'],
        summary: 'Remove a trail from your wishlist',
        security: secured,
        parameters: [{ name: 'trailId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          204: { description: 'Removed' },
          404: errorResponse('Not in wishlist'),
          ...authErrors,
        },
      },
    },
    '/api/v1/me/data': {
      delete: {
        tags: ['Me'],
        summary: 'Delete all your hikes, reviews and wishlist items',
        security: secured,
        responses: {
          200: {
            description: 'Counts of deleted items',
            content: json(
              dataOf({
                type: 'object',
                properties: {
                  deleted: {
                    type: 'object',
                    properties: {
                      hikes: { type: 'integer' },
                      reviews: { type: 'integer' },
                      wishlist: { type: 'integer' },
                    },
                  },
                },
              }),
            ),
          },
          ...authErrors,
        },
      },
    },
  },
  components: {
    securitySchemes: {
      firebase: { type: 'http', scheme: 'bearer', bearerFormat: 'Firebase ID token' },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'BAD_REQUEST' },
              message: { type: 'string' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { path: { type: 'string' }, message: { type: 'string' } },
                },
              },
            },
          },
        },
      },
      Health: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['ok', 'degraded'] },
          database: { type: 'string' },
          uptimeSeconds: { type: 'integer' },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer' },
          limit: { type: 'integer' },
          total: { type: 'integer' },
          totalPages: { type: 'integer' },
        },
      },
      Trail: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          slug: { type: 'string', example: 'kalsubai' },
          name: { type: 'string' },
          region: { type: 'string' },
          state: { type: 'string' },
          location: {
            type: 'object',
            properties: { lat: { type: 'number' }, lng: { type: 'number' } },
          },
          distanceKm: { type: 'number', description: 'Round trip, approximate' },
          elevationGainM: { type: 'number' },
          peakElevationM: { type: 'number' },
          difficulty: { type: 'string', enum: ['Easy', 'Moderate', 'Hard'] },
          durationHours: { type: 'number', description: 'Walking time' },
          days: { type: 'integer', description: 'Usual days, for multi-day treks only' },
          bestSeason: {
            type: 'array',
            items: { type: 'string', enum: ['Monsoon', 'Winter', 'Summer'] },
          },
          description: { type: 'string' },
          highlights: { type: 'array', items: { type: 'string' } },
          dataQuality: { type: 'string', enum: ['approximate', 'verified'] },
          ratingAvg: { type: 'number' },
          ratingCount: { type: 'integer' },
          photo: {
            type: 'object',
            description:
              'Openly licensed photo (Wikimedia Commons). Served as {src}-640.webp, -1280.webp and -1920.webp.',
            properties: {
              src: { type: 'string', example: '/photos/lohagad' },
              alt: { type: 'string' },
              author: { type: 'string' },
              license: { type: 'string', example: 'CC BY-SA 4.0' },
              licenseUrl: { type: 'string', format: 'uri' },
              sourceUrl: { type: 'string', format: 'uri' },
            },
          },
        },
      },
      WeatherDay: {
        type: 'object',
        properties: {
          date: { type: 'string', format: 'date' },
          weatherCode: { type: 'integer' },
          summary: { type: 'string' },
          tempMaxC: { type: 'number' },
          tempMinC: { type: 'number' },
          precipProbability: { type: 'number' },
          precipMm: { type: 'number' },
          windMaxKmh: { type: 'number' },
          gustMaxKmh: { type: 'number' },
          sunrise: { type: 'string' },
          sunset: { type: 'string' },
          score: { type: 'integer', minimum: 0, maximum: 100 },
          label: { type: 'string', enum: ['Great', 'Fair', 'Poor', 'Avoid'] },
          reasons: { type: 'array', items: { type: 'string' } },
        },
      },
      Weather: {
        type: 'object',
        properties: {
          timezone: { type: 'string' },
          elevationM: {
            type: 'number',
            nullable: true,
            description: 'Terrain elevation at the trail point (Open-Meteo)',
          },
          days: { type: 'array', items: ref('WeatherDay') },
          bestDay: { type: 'string', format: 'date', nullable: true },
          fetchedAt: { type: 'string', format: 'date-time' },
        },
      },
      Review: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          userName: { type: 'string' },
          trail: { type: 'string' },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          comment: { type: 'string' },
          isMine: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      ReviewInput: {
        type: 'object',
        required: ['rating'],
        properties: {
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          comment: { type: 'string', maxLength: 1000 },
        },
      },
      Hike: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          trail: ref('Trail'),
          completedOn: { type: 'string', format: 'date-time' },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          durationMin: { type: 'integer' },
          notes: { type: 'string' },
        },
      },
      HikeInput: {
        type: 'object',
        required: ['trailId', 'completedOn'],
        properties: {
          trailId: { type: 'string' },
          completedOn: { type: 'string', format: 'date', example: '2026-11-30' },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          durationMin: { type: 'integer', minimum: 1 },
          notes: { type: 'string', maxLength: 1000 },
        },
      },
      HikeUpdate: {
        type: 'object',
        description: 'Send only the fields to change. null clears rating or durationMin.',
        properties: {
          completedOn: { type: 'string', format: 'date' },
          rating: { type: 'integer', minimum: 1, maximum: 5, nullable: true },
          durationMin: { type: 'integer', minimum: 1, nullable: true },
          notes: { type: 'string', maxLength: 1000 },
        },
      },
      WishlistItem: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          trail: ref('Trail'),
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Stats: {
        type: 'object',
        properties: {
          totalHikes: { type: 'integer' },
          uniqueTrails: { type: 'integer' },
          hikesThisYear: { type: 'integer' },
          totalDistanceKm: { type: 'number' },
          totalElevationGainM: { type: 'number' },
          highestPeak: { type: 'object', nullable: true },
          difficultySplit: {
            type: 'object',
            properties: {
              Easy: { type: 'integer' },
              Moderate: { type: 'integer' },
              Hard: { type: 'integer' },
            },
          },
          perMonth: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                month: { type: 'string' },
                count: { type: 'integer' },
                distanceKm: { type: 'number' },
              },
            },
          },
          currentStreakMonths: { type: 'integer' },
          records: { type: 'object' },
          badges: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                description: { type: 'string' },
                earned: { type: 'boolean' },
              },
            },
          },
        },
      },
    },
  },
};
