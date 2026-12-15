
var db = require('../config/connection');
var collection = require('../config/collections');

module.exports = {

    addUser: async (userData) => {
        try {

            const user = {
                firebaseUid: userData.uid,
                Name: userData.name,
                Email: userData.email
            };

            const result = await db.get()
                .collection(collection.USER_COLLECTION)
                .updateOne(
                    { firebaseUid: userData.uid },
                    {
                        $setOnInsert: {
                            ...user,
                            createdAt: new Date()
                        }
                    },
                    { upsert: true }
                );

            if (result.upsertedCount === 1) {
                console.log("New user added to MongoDB");
            } else {
                console.log("User already exists in MongoDB");
            }

            return result;

        } catch (error) {
            console.log("Error adding user:", error);
            throw error;
        }
    }

};
