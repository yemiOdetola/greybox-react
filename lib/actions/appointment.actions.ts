"use server";

import { revalidatePath } from "next/cache";

import { Appointment } from "@/types/appwrite.types";

import { apiClient } from "../api-client";

//  CREATE APPOINTMENT
export const createAppointment = async (
  appointment: CreateAppointmentParams
) => {
  try {
    const patients = await apiClient.getCollection<Patient>("patients");
    const patient = patients.find((record) => record.userId === appointment.userId);

    if (!patient) {
      throw new Error("Patient record not found for this user");
    }

    const newAppointment = await apiClient.createItem<Appointment>("appointments", {
      userId: appointment.userId,
      patient,
      primaryPhysician: appointment.primaryPhysician,
      schedule: new Date(appointment.schedule).toISOString(),
      reason: appointment.reason,
      status: appointment.status,
      note: appointment.note,
      cancellationReason: null,
      $id: `appointment_${Date.now()}`,
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
    });

    revalidatePath("/admin");
    return newAppointment;
  } catch (error) {
    console.error("An error occurred while creating a new appointment:", error);
    throw error;
  }
};

//  GET RECENT APPOINTMENTS
export const getRecentAppointmentList = async () => {
  try {
    const appointments = await apiClient.getCollection<Appointment>("appointments");
    const sortedAppointments = [...appointments].sort(
      (left, right) =>
        new Date(right.$createdAt ?? right.schedule).getTime() -
        new Date(left.$createdAt ?? left.schedule).getTime()
    );

    const initialCounts = {
      scheduledCount: 0,
      pendingCount: 0,
      cancelledCount: 0,
    };

    const counts = sortedAppointments.reduce(
      (acc, appointment) => {
        switch (appointment.status) {
          case "scheduled":
            acc.scheduledCount++;
            break;
          case "pending":
            acc.pendingCount++;
            break;
          case "cancelled":
            acc.cancelledCount++;
            break;
        }
        return acc;
      },
      initialCounts
    );

    const data = {
      totalCount: sortedAppointments.length,
      ...counts,
      documents: sortedAppointments,
    };

    return data;
  } catch (error) {
    console.error(
      "An error occurred while retrieving the recent appointments:",
      error
    );
    throw error;
  }
};

//  SEND SMS NOTIFICATION
export const sendSMSNotification = async (userId: string, content: string) => {
  try {
    return {
      userId,
      content,
      delivered: false,
    };
  } catch (error) {
    console.error("An error occurred while sending sms:", error);
    throw error;
  }
};

//  UPDATE APPOINTMENT
export const updateAppointment = async ({
  appointmentId,
  userId,
  timeZone,
  appointment,
  type,
}: UpdateAppointmentParams) => {
  try {
    const updatedAppointment = await apiClient.updateItem<Appointment>(
      "appointments",
      appointmentId,
      {
        ...appointment,
        schedule: appointment.schedule
          ? new Date(appointment.schedule).toISOString()
          : undefined,
        $updatedAt: new Date().toISOString(),
      }
    );

    if (!updatedAppointment) throw Error;

    if (type !== "cancel") {
      await sendSMSNotification(userId, "Appointment updated");
    }

    revalidatePath("/admin");
    return updatedAppointment;
  } catch (error) {
    console.error("An error occurred while scheduling an appointment:", error);
    throw error;
  }
};

// GET APPOINTMENT
export const getAppointment = async (appointmentId: string) => {
  try {
    const appointment = await apiClient.getItem<Appointment>(
      "appointments",
      appointmentId
    );

    return appointment;
  } catch (error) {
    console.error(
      "An error occurred while retrieving the existing patient:",
      error
    );
    throw error;
  }
};
