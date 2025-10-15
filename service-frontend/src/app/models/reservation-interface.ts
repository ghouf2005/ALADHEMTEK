export interface Reservation {
    id?: number;
    clientId: number;
    taskIds: number[];
    reservationDate: string; // ISO string
    address: string;
    note?: string;
    startday: string;  // format yyyy-MM-dd
    startTime: string; // format HH:mm
    status?: string; // Reservation status (e.g., PENDING, CONFIRMED, CANCELLED)
    tasks?: Task[]; // Tasks with their current prices
    totalPrice?: number; // Total price calculated by backend
  }
  
  export interface Task {
    id: number;
    name: string;
    duration: number;
    description: string;
    serviceId: number;
    imageName: string;
    rates: Rate[];
    price?: number; // Current price set by backend
  }
  
  export interface Rate {
    id: number;
    price: number;
  }
  