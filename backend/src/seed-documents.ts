import "dotenv/config";
import mongoose from "mongoose";
import { Vehicle, User, VehicleDocument } from "./models";

const uri = process.env.DATABASE_URL;

async function seedDocuments() {
  if (!uri) throw new Error("DATABASE_URL is required");
  await mongoose.connect(uri);
  console.log("Connected to MongoDB for document seeding");

  const vehicles = await Vehicle.find();
  if (vehicles.length === 0) {
    console.log("No vehicles found in the database. Please run npm run seed first.");
    await mongoose.disconnect();
    return;
  }

  const user = await User.findOne();
  const userId = user ? user._id : undefined;

  // Dummy base64 representating a basic PDF file
  const dummyPDF = "JVBERi0xLjQKMSAwIG9iagogIDw8IC9UeXBlIC9DYXRhbG9nCiAgICAgL1BhZ2VzIDIgMCBSCgogID4+CmVuZG9iagoyIDAgb2JqCiAgPDwgL1R5cGUgL1BhZ2VzCiAgICAgL0tpZHMgWyAzIDAgUiBdCiAgICAgL0NvdW50IDEKICA+PgplbmRvYmoKMyAwIG9iagogIDw8IC9UeXBlIC9QYWdlCiAgICAgL1BhcmVudCAyIDAgUgogICAgIC9SZXNvdXJjZXMgPDwgL0ZvbnQgPDwgL0YxIDQgMCBSID4+ID4+CiAgICAgL01lZGlhQm94IFsgMCAwIDU5NSA4NDIgXQogICAgIC9Db250ZW50cyA1IDAgUgogID4+CmVuZG9iago0IDAgb2JqCiAgPDwgL1R5cGUgL1ZvbnQKICAgICAvU3VidHlwZSAvVHlwZTEKICAgICAvQmFzZUZvbnQgL0hlbHZldGljYQogID4+CmVuZG9iago1IDAgb2JqCiAgPDwgL0xlbmd0aCA0NCA+PgpzdHJlYW0KQlQKICAvRjEgMjQgVGYKICA3MCA3MDAgVGQKICAoVmVoaWNsZSBEb2N1bWVudCkgVGoKRVQKZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgNgogMDAwMDAwMDAwMCA2NTUzNSBmIAogMDAwMDAwMDAxNyAwMDAwMCBuIAogMDAwMDAwMDA3NyAwMDAwMCBuIAogMDAwMDAwMDE0NiAwMDAwMCBuIAogMDAwMDAwMDI1OCAwMDAwMCBuIAogMDAwMDAwMDMzNiAwMDAwMCBuIAp0cmFpbGVyCiAgPDwgL1NpemUgNgogICAgIC9Sb290IDEgMCBSCgogID4+CnN0YXJ0eHJlZgogNDMxCiUlRU9G";

  const docsToInsert = [];

  const documentTypes = [
    {
      type: "INSURANCE" as const,
      nameSuffix: "_insurance.pdf",
      mimeType: "application/pdf",
      notes: "Commercial Comprehensive Vehicle Insurance policy.",
      expiryOffsetDays: 330 // ~11 months
    },
    {
      type: "REGISTRATION" as const,
      nameSuffix: "_registration.pdf",
      mimeType: "application/pdf",
      notes: "State Transport Registration Certificate.",
      expiryOffsetDays: 730 // ~2 years
    },
    {
      type: "POLLUTION" as const,
      nameSuffix: "_puc.pdf",
      mimeType: "application/pdf",
      notes: "Pollution Under Control (PUC) certificate.",
      expiryOffsetDays: 120 // ~4 months
    },
    {
      type: "ROADWORTHINESS" as const,
      nameSuffix: "_fitness.pdf",
      mimeType: "application/pdf",
      notes: "Fitness and roadworthiness certificate.",
      expiryOffsetDays: 240 // ~8 months
    }
  ];

  for (const vehicle of vehicles) {
    // Check if the vehicle already has documents
    const count = await VehicleDocument.countDocuments({ vehicleId: vehicle._id });
    if (count > 0) {
      console.log(`Vehicle ${vehicle.registrationNo} already has ${count} documents. Skipping...`);
      continue;
    }

    console.log(`Seeding documents for vehicle: ${vehicle.registrationNo}`);
    for (const docInfo of documentTypes) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + docInfo.expiryOffsetDays);

      docsToInsert.push({
        vehicleId: vehicle._id,
        documentType: docInfo.type,
        fileName: `${vehicle.registrationNo.toLowerCase().replace(/-/g, "_")}${docInfo.nameSuffix}`,
        mimeType: docInfo.mimeType,
        contentBase64: dummyPDF,
        expiryDate,
        notes: `${docInfo.notes} Registered under ID: ${vehicle.registrationNo}`,
        uploadedBy: userId,
      });
    }
  }

  if (docsToInsert.length > 0) {
    const result = await VehicleDocument.insertMany(docsToInsert);
    console.log(`Successfully seeded ${result.length} vehicle documents!`);
  } else {
    console.log("No new documents needed seeding.");
  }

  await mongoose.disconnect();
  console.log("Disconnected from MongoDB.");
}

seedDocuments().catch(async error => {
  console.error("Document seeding failed:", error);
  await mongoose.disconnect();
  process.exit(1);
});
