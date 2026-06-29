"use server";

import { apiClient } from "../api-client";

// CREATE USER
export const createUser = async (user: CreateUserParams) => {
  try {
    const newUser = await apiClient.createItem("users", {
      ...user,
      $id: `user_${Date.now()}`,
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
    });

    return newUser;
  } catch (error: any) {
    console.error("An error occurred while creating a new user:", error);
    throw error;
  }
};

// GET USER
export const getUser = async (userId: string) => {
  try {
    const user = await apiClient.getItem("users", userId);
    return user;
  } catch (error) {
    console.error(
      "An error occurred while retrieving the user details:",
      error
    );
    throw error;
  }
};

// REGISTER PATIENT
export const registerPatient = async ({
  identificationDocument,
  ...patient
}: RegisterUserParams) => {
  try {
    const newPatient = await apiClient.createItem("patients", {
      ...patient,
      $id: `patient_${Date.now()}`,
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
    });

    return newPatient;
  } catch (error) {
    console.error("An error occurred while creating a new patient:", error);
    throw error;
  }
};

// GET PATIENT
export const getPatient = async (userId: string) => {
  try {
    const patients = await apiClient.getCollection("patients");
    const patient = (patients as any[]).find((p) => p.userId === userId);

    if (!patient) {
      return null;
    }

    return patient;
  } catch (error) {
    console.error(
      "An error occurred while retrieving the patient details:",
      error
    );
    throw error;
  }
};
