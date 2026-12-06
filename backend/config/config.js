require('dotenv').config();

const localConfig = {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres'
};

const cloudConfig = {
    use_env_variable: 'DATABASE_URL',
    dialect: 'postgres',
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: true
        }
    }
};

module.exports = {
    development: localConfig,
    test: localConfig,
    production: process.env.DATABASE_URL ? cloudConfig : localConfig
};