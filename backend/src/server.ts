import { app } from "./app.js";
import { sequelize } from "./config/database.js";
import { env } from "./config/env.js";
import { defineAssociations } from "./models/associations.js";



async function startServer() {
  try {

    defineAssociations();

    await sequelize.authenticate();

    console.log("PostgreSQL connection established.");

    // Synchronize the models with the database.
    // await sequelize.sync();

    // Drop tables and Recreate everything.
    // await sequelize.sync({ force: true }).then(() => {
    //   console.log("Database synchronized.");
    // });

    console.log("Models synchronized.");

    app.listen(env.PORT, () => {
      console.log(
        `Server running at http://localhost:${env.PORT}`
      );
    });

  } catch (error) {

    console.error(
      "Failed to start the application:",
      error
    );

    process.exit(1);
  }
}

startServer();