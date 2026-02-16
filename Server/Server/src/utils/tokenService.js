require("dotenv").config();
const jwt = require("jsonwebtoken");
const crypto = require('crypto');

class TokenService {
    genrateAccessToken(payload) {
        return jwt.sign(
            {
                ...payload,
                type: "access"
            },
            process.env.SECRET_ACCESS_TOKEN_KEY,
            /* {
                expiresIn: "15m",
            } */
        );
    }

    genrateRefreshToken(payload) {
        return jwt.sign(
            {
                ...payload,
                type: "refresh"
            },
            process.env.SECRET_REFRESH_TOKEN_KEY,
            {
                expiresIn: "7d",
            }
        );
    }

    verifyAccessToken(token) {
        try {
            return jwt.verify(token, process.env.SECRET_ACCESS_TOKEN_KEY)
        } catch (error) {
            if(error.name === "TokenExpiredError") {
                throw new Error("Access Token Expired");
            }

            if(error.name === "JsonWebTokenError") {
                throw new Error("Invalid Access Token");
            }

            throw new Error("Token Verification Faild")
        }
    }

    verifyRefreshToken(token) {
        try {
            return jwt.verify(token, process.env.SECRET_REFRESH_TOKEN_KEY)
        } catch (error) {
            if(error.name === "TokenExpiredError") {
                throw new Error("Refresh Token Expired");
            }

            if(error.name === "JsonWebTokenError") {
                throw new Error("Invalid Refresh Token");
            }

            throw new Error("Token Verification Faild")
        }
    }

    generateKey(length = 32) {
        // Generate random bytes and convert to hex string
        return crypto.randomBytes(Math.ceil(length / 2))
            .toString('hex') // Convert to hexadecimal
            .slice(0, length); // Trim to exact length
    }

    decodeToken(token) {
        return jwt.decode(token);
    }

    // Check if token is about to expire (within 5 minutes)
    isTokenExpiringSoon(token) {
        const decoded = this.decodeToken(token);
        if (!decoded || !decoded.exp) return false;
        
        const currentTime = Math.floor(Date.now() / 1000);
        const timeUntilExpiry = decoded.exp - currentTime;
        
        return timeUntilExpiry < 300; // 5 minutes
    }
}

module.exports = new TokenService();