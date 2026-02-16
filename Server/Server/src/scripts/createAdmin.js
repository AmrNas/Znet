require("dotenv").config();
const Admin = require("../models/Admin");
const connectDB = require("../utils/connectDB");

const createAdminUser = async () => {
    try {
        await connectDB();

        const adminData = {
            phone: process.env.ADMIN_PHONE,
            password: process.env.ADMIN_PASS,
            name: process.env.ADMIN_NAME,
            role: "admin"
        }

        const secondAdminData = {
            phone: process.env.SECOND_ADMIN_PHONE,
            password: process.env.SECOND_ADMIN_PASS,
            name: process.env.SECOND_ADMIN_NAME,
            role: "admin"
        }

        const existedAdmin = await Admin.findOne({ role: "admin", phone: adminData.phone  });
        const existedSecondAdmin = await Admin.findOne({ role: "admin", phone: secondAdminData.phone });

        if(!existedAdmin && !secondAdminData) {
            console.error("Admins is already exist");
            process.exit(1);
        }
        
        if(!existedAdmin) {
            await Admin.create({
                ...adminData
            });
        }
        
        if(!existedSecondAdmin) {
            await Admin.create({
                ...secondAdminData
            });
        } 

        console.log("Super Admins is Created Successfully");
        process.exit(0);
    } catch (error) {
        console.error("Error creating superadmins User:", error.message)
        process.exit(1);
    }
}

createAdminUser();