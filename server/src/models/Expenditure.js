import mongoose from 'mongoose';
const expenditureSchema = new mongoose.Schema({
  base: { type: mongoose.Schema.Types.ObjectId, ref: 'Base', required: true },
  equipmentType: { type: mongoose.Schema.Types.ObjectId, ref: 'EquipmentType', required: true },
  quantity: { type: Number, required: true },
  expendedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expendedAt: { type: Date, default: Date.now },
  note: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});
export default mongoose.model('Expenditure', expenditureSchema);
