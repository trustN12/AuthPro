# AuthPro

Tech Stacks :  


----------------
----------------
    PHASE-3 
----------------
----------------

## What is bcrypt?
- We should never save a user's original password directly in MongoDB.
When the user logs in, bcrypt compares the submitted password with the stored hash.

## What is JWT?
- JWT stands for JSON Web Token.

It is a token that allows our backend to identify an authenticated user.

- We will use two tokens:
 
Token	          Purpose	                     Lifetime
-----           -------                      --------
Access token   	Access protected APIs	       15 minutes
Refresh token	  Obtain a new access token	   7 days

- When an access token expires, the client can use its refresh token to obtain a new pair of tokens without asking the user to log in again.


# Install auth packages
- npm install bcryptjs jsonwebtoken

# We are installing:
- bcryptjs — password hashing.
- jsonwebtoken — creating and verifying JWT tokens.
We'll use bcryptjs because it is straightforward to install and works well for this learning project.



# Create the following files:

AUTHPRO/
│
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   └── auth.controller.js
│   │
│   ├── models/
│   │   └── user.model.js
│   │
│   ├── routes/
│   │   └── auth.routes.js
│   │
│   ├── middlewares/
│   │   └── auth.middleware.js
│   │
│   ├── utils/
│   │   └── token.js
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── .gitignore
└── package.json




## Configure JWT environment variables

ACCESS_TOKEN_SECRET=YOUR_ACCESS_TOKEN_SECRET
REFRESH_TOKEN_SECRET=YOUR_REFRESH_TOKEN_SECRET

ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

## Generate secure secrets

- openssl rand -hex 32

:bangbang: Run it twice.Use the first generated value for ACCESS_TOKEN_SECRET and the second for REFRESH_TOKEN_SECRET.

-------------------------
-------------------------

refreshTokenHash: {
  type: String,
  select: false,
}


#### We will store a hash of the refresh token instead of storing the original refresh token. This makes our refresh-token storage safer if the database is exposed.
-------------------------
-------------------------



## API — Get Current User ##

--> API 3 — Get Current User <--

URL: http://localhost:5001/api/v1/auth/me

In Postman:
1. Open the Authorization tab.
2. Select Bearer Token.
3. Paste your access token.
4. Click Send.


## Expected response:

{
  "success": true,
  "user": {
    "id": "YOUR_USER_ID",
    "name": "Nabarun Biswas",
    "email": "nabarun@example.com",
    "role": "user",
    "isEmailVerified": false
  }
}

--> Sending the same request without a token <--

# You should receive:
{
  "success": false,
  "message": "Access token is required"
}



**** This confirms that our protected route is working. ****



## API — Refresh Access Token ##

-- POST: Refresh token

URL: http://localhost:5001/api/v1/auth/refresh-token


- JSON
{
  "refreshToken": "YOUR_CURRENT_REFRESH_TOKEN"
}



- Expected Response
{
  "success": true,
  "message": "Tokens refreshed successfully",
  "tokens": {
    "accessToken": "NEW_ACCESS_TOKEN",
    "refreshToken": "NEW_REFRESH_TOKEN"
  }
}


**** Important: The old refresh token is replaced. Use the new refresh token for your next refresh request. ****




## API — Logout ##
- POST: Logout

URL: http://localhost:5001/api/v1/auth/logout

--> JSON <--
{
  "refreshToken": "YOUR_LATEST_REFRESH_TOKEN"
}

--> EXPECTED RESPONSE <--
{
  "success": true,
  "message": "Logout successful"
}


**** 
The stored refresh-token hash is removed. The old refresh token can no longer be used to obtain new tokens.

## Note: The already-issued access token remains valid until it expires. Immediate access-token revocation would require an additional mechanism.
****




## Authentication API summary ##
Method	  Endpoint	         Purpose
------    --------           --------
POST	    /register	         Register a user
POST	    /login	           Login
GET	      /me	               Get current user
POST	    /refresh-token	   Rotate tokens
POST	    /logout	           Invalidate refresh token


## FULL ENDPOINTS ##
- POST   /api/v1/auth/register
- POST   /api/v1/auth/login
- GET    /api/v1/auth/me
- POST   /api/v1/auth/refresh-token
- POST   /api/v1/auth/logout