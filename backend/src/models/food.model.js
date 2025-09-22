const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const foodSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  video: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  foodPartnerId: {
    type: Schema.Types.ObjectId,
    ref: "foodPartner",
    required: true,
  },
});
const foodModel = mongoose.model("food", foodSchema);
module.exports = foodModel;
