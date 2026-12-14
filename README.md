# MovieFlex API

A REST API for a movie catalogue, built with Node.js, Express 5 and MongoDB. It covers JWT authentication, role based access, a full password reset flow over email, and movie endpoints that support filtering, sorting, field selection and pagination, plus two MongoDB aggregation reports.

## Tech stack

- **Node.js + Express 5** for the HTTP layer
- **MongoDB + Mongoose 8** for data and schema validation
- **JSON Web Tokens** (`jsonwebtoken`) for auth
- **bcrypt** for password hashing
- **nodemailer** for the password reset email
- **helmet**, **express-mongo-sanitize** and **express-rate-limit** for hardening
- **validator** for schema level string checks
- **qs** for the query parser

## What it does

- Signup and login, with the JWT returned in the response and also set as an `httpOnly` cookie (`secure` in production)
- Password reset by email: the raw token goes to the user, only its SHA-256 hash is stored, and it expires after 10 minutes
- Password change invalidates old tokens: every protected request compares the token's `iat` against `passwordChangedAt`, so tokens issued before the last password change are rejected with 401
- Role based access (`user` / `admin`); deleting a movie requires the admin role
- Soft delete for users: `deleteMe` sets `Active` to `'false'`, and a `pre(/^find/)` hook keeps inactive users out of every query
- Movies API with query features (filter, sort, field selection, pagination) and two aggregation endpoints
- Central error handling: a custom `CustomeError` class, an async wrapper, and one global handler that maps Mongoose and JWT errors (`CastError`, duplicate key `11000`, `ValidationError`, `TokenExpiredError`, `JsonWebTokenError`) to clean responses in production
- Rate limiting: 5 requests per IP per 15 minutes on everything under `/api`
- NoSQL injection protection with `express-mongo-sanitize`, `helmet` headers, and a 20 kb JSON body limit

## Project structure

```
.
├── app.js                  # Express app: middleware, routes, 404 handler
├── server.js               # Entry point: loads env, connects to MongoDB, starts the server
├── Routes/
│   ├── authRouter.js       # /api/v1/auth
│   ├── movrouter.js        # /api/v1/movies
│   └── userRouter.js       # /api/v1/user
├── controller/
│   ├── authcontroller.js   # signup, login, protected, restrict, forgot/reset password
│   ├── moviescontroller.js # CRUD plus the aggregation handlers
│   ├── userController.js   # user list, password change, profile update, soft delete
│   └── errorController.js  # global error handler (dev and production branches)
├── models/
│   ├── moviesmodel.js      # movie schema, virtuals, query middleware
│   └── userlogmodel.js     # user schema, hashing hooks, reset token methods
├── utiles/
│   ├── apperror.js         # CustomeError class
│   ├── asynchandler.js     # async wrapper that forwards errors to next()
│   ├── email.js            # nodemailer transport and send function
│   └── queryobj.js         # Apifeatures: filter / sort / limitfields / pagination
├── data/
│   ├── movies.json         # 8 seed movies
│   └── import-dev-data.js  # seed script
├── staticservice/          # static files served at /
└── package.json
```

`cont_on_json.js` is an earlier version of the same idea that reads and writes `data/movies.json` directly, with no Express and no MongoDB. It is kept for reference and is not part of the running server.

## Getting started

**Requirements:** Node.js 18 or newer, a MongoDB connection (local or Atlas), and an SMTP account if you want the password reset email to send.

1. Clone the repo and install dependencies:

```bash
git clone https://github.com/ziadyasser342321/movieflex.git
cd movieflex
npm install
```

2. Create `config.env` in the project root (the server loads that exact path) and fill it in:

```ini
url_mongosh=mongodb://127.0.0.1:27017/movieflex
port=3000
NODE_ENV=development
SECRET_STR=your_jwt_secret
LOGIN_EXPIRES=90d
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_smtp_user
EMAIL_PASS=your_smtp_password
```

| Variable | Purpose |
| --- | --- |
| `url_mongosh` | MongoDB connection string |
| `port` | HTTP port, defaults to `3000` |
| `NODE_ENV` | `development` or `production`; controls the error format and the `secure` cookie flag |
| `SECRET_STR` | JWT signing secret |
| `LOGIN_EXPIRES` | JWT lifetime, for example `90d` |
| `EMAIL_HOST` | SMTP host |
| `EMAIL_PORT` | SMTP port |
| `EMAIL_USER` | SMTP username |
| `EMAIL_PASS` | SMTP password |

3. Start the server:

```bash
node server.js
```

`package.json` also has two scripts, `npm run ziad` and `npm run start_prod`. Both use the Windows `SET` syntax and `nodemon`, and `nodemon` is not in the dependencies, so `node server.js` is the reliable way to run the app.

4. Optional, load the seed data (8 movies):

```bash
node data/import-dev-data.js --import   # import
node data/import-dev-data.js --delete   # wipe the collection
```

The seed script loads its env from `./test/config.env` and imports the model from `./../module/moviesmodel.js`. Point both at the real paths (`./config.env` and `./models/moviesmodel.js`) before running it.

The server also serves `staticservice/` as static files, so `http://localhost:3000/demo.html` returns a small demo page.

## Endpoints

All routes are mounted under `/api/v1`, and the rate limiter applies to all of them. Because it allows only 5 requests per IP per 15 minutes, local testing will hit the limit quickly; raise `limit` in `app.js` while you develop.

### Auth, `/api/v1/auth`

| Method | Path | Auth | Body | Description |
| --- | --- | --- | --- | --- |
| POST | `/signup` | none | `name`, `email`, `password`, `confirmpassword` | Create a user and return a token |
| POST | `/login` | none | `email`, `password` | Log in and return a token |
| POST | `/forgetPassword` | none | `email` | Create a reset token and email the link |
| PATCH | `/resetPassword/:token` | reset token in the URL | `password`, `confirmpassword` | Set a new password, clears the reset token |

Send the token on protected routes as a bearer header:

```
Authorization: Bearer <token>
```

The token is also set as a `jwt` `httpOnly` cookie for browser clients; the `protected` middleware reads it from the `Authorization` header.

### Movies, `/api/v1/movies`

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/` | bearer | List movies. Supports `page`, `limit`, `sort`, `fields` and field filters |
| POST | `/` | none | Create a movie |
| GET | `/:id` | bearer | One movie by id |
| PATCH | `/:id` | none | Update a movie, validators run |
| DELETE | `/:id` | bearer, `admin` role | Delete a movie |
| GET | `/high-rated` | none | Top 5 movies by rating |
| GET | `/movie-stage` | none | Aggregation: the release year with the most movies rated 4.5 or higher, with count, average, min, max and total price, and the movie names |
| GET | `/movie-genre/:genre` | none | Aggregation: per genre, the movie count, total price and movie names |

`/high-rated` and `/movie-genre/:genre` are registered before `/:id`, so they are not captured by the id route.

**Movie fields:** `name` (at least 4 characters, unique), `description`, `duration` (minutes), `ratings` (1 to 10), `totalRating`, `releaseYear`, `releaseDate`, `genres` (array), `directors` (array), `actors` (array), `coverImage`, `price`. Responses also include a `durationInHour` virtual, so `119` comes back as `1h59m`.

**Query features on `GET /api/v1/movies`:**

```
GET /api/v1/movies?ratings[gte]=7&sort=-ratings,name&fields=name,ratings,price&page=2&limit=5
```

- Filtering accepts only keys that exist on the schema, and the operators `gte`, `gt`, `lte` and `lt` are translated to their MongoDB equivalents
- `sort` takes a comma separated list, `-` for descending, and defaults to `name`
- `fields` takes a comma separated list and defaults to everything except `__v`
- `page` defaults to `1` and `limit` to `10`

### Users, `/api/v1/user`

| Method | Path | Auth | Body | Description |
| --- | --- | --- | --- | --- |
| GET | `/getusers` | none | none | List all active users |
| PATCH | `/updatepassword` | bearer | `oldpassword`, `newpassword`, `confirmpassword` | Change the password, returns a fresh token |
| PATCH | `/updateMe` | bearer | `name`, `email`, `photo` | Update the profile; rejects password fields |
| PATCH | `/deleteMe` | bearer | none | Soft delete the account, responds `204` |

## Notes on the data layer

- Every `find` query gets `releaseYear >= 2012` added by a `pre(/^find/)` hook, and every aggregation pipeline gets the same `$match` prepended. The API only returns movies released from 2012 onwards.
- A `pre(/^find/)` and `post(/^find/)` pair measures query time, and a `post('save')` hook logs the saved document name. Both append to `files/test.txt`.
- Passwords are hashed with bcrypt (cost 10) in a `pre('save')` hook, `password` is `select: false` so it never leaves the API by default, and `confirmpassword` is compared before saving and then dropped.

## Known gaps

- No automated tests yet.
- The reset link is built as `/api/v1/user/resetPassword/:token`, but the route lives under `/api/v1/auth`, so the emailed link does not resolve. It needs the path corrected in `authcontroller.js`.
- `POST /api/v1/movies`, `PATCH /api/v1/movies/:id` and `GET /api/v1/user/getusers` are not behind `protected` yet.
- `signup` accepts `role` from the request body, so a client can create an admin. It should be forced to `user` and promoted server side.
- The email sender in `utiles/email.js` is hardcoded and should come from an env var.

## Author

Ziad Yasser, [github.com/ziadyasser342321](https://github.com/ziadyasser342321)
