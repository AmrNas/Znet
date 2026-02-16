const axios = require('axios');
const { logger } = require('./logger');

class WhatsAppService {
    constructor() {
        this.apiUrl = process.env.WHATSAPP_API_URL;
        this.apiKey = process.env.WHATSAPP_API_KEY;
        this.type = "text"
    }
    
    async sendMessage(phone, message) {
        try {
            // Remove + if present
            const cleanPhone = "+963" + phone?.slice(1);
            
            const response = await axios.post(this.apiUrl, {
                phone: cleanPhone,
                message: message,
                type: this.type
            }, {
                headers: {
                    "X-API-KEY": this.apiKey
                }
            });
            
            return response.data.success;
        } catch (error) {
            logger.error(`WhatsApp error: ${error.message}`);
            return false;
        }
    }
}

module.exports = new WhatsAppService();