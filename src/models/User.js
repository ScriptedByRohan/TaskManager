import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        isVerified: {
            type: Boolean,
            default: false
        },

        verificationCodeHash: {
            type: String,
            select: false
        },

        verificationCodeExpires: {
            type: Date,
            select: false
        },

        dateOfBirth: {
            type: Date,
            default: null
        },

        avatar: {
            type: String,
            default: null
        },
        resetPasswordOtpHash: {
            type: String,
            select: false
        },

        resetPasswordOtpExpires: {
            type: Date,
            select: false
        },

        resetPasswordVerifiedUntil: {
            type: Date,
            select: false
        },
    },
    {
        timestamps: true
    }
);

// Hash password before saving
//.pre is used to run a function before a particular thing happens
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 12);
    });


//userschema.method is used to add custom methods that can be called on individual user     
// Compare entered password with hashed password
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
