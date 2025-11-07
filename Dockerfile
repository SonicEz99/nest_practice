# Use Node.js image
FROM node:22

# Set working directory
WORKDIR /usr/src/app

# Copy package files first (for better caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# ก็อปปี้ไฟล์ทั้งหมดไปที่ working directory จุดแรกเป็นไฟล์ในโปรเจ็ค จุดที่สองเป็นไฟล์ในคอนเทนเนอร์
COPY . .

# portไว้รันแอพ
EXPOSE 3000

# เอาไว้รันตัวของเว็ป (can be overridden by docker-compose)
CMD ["npm", "run", "start:dev"]
