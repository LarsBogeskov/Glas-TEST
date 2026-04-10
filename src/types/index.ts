import { DefaultSession, DefaultUser } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    role: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    role: string;
    id: string;
  }
}

export type BookingFormData = {
  orderType: "REPLACEMENT" | "CHIP_REPAIR";
  glassType: "WINDSHIELD" | "REAR_WINDOW" | "SIDE_WINDOW";
  weSupplyGlass: boolean;
  date: string;
  timeSlot: "MORNING" | "FORENOON" | "AFTERNOON" | "FULL_DAY" | "CUSTOM";
  carReadyAt: string;
  carDoneBy: string;
  isWaitingCustomer: boolean;
  isAtWorkshop: boolean;
  address: string;
  licensePlate: string;
  carInfo: string;
  notes: string;
};
