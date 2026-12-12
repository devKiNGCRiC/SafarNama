import mongoose from 'mongoose';
import Booking from '../Models/TourBookingModel.js';
import Tour from '../Models/TourModel.js';
import bookingService from '../services/bookingServices.js';

const MAX_GUESTS = 50;

// The price is always worked out here from the tour in the database. Anything the
// browser sends as a price or tour name is ignored, so it cannot be edited.
export function priceFor(tour, guests) {
  const perPerson = Number(tour?.pricing?.adult);
  if (!Number.isFinite(perPerson) || perPerson < 0) return null;
  let total = perPerson * guests;
  const discount = tour.pricing.groupDiscount;
  if (discount?.minPeople && guests >= discount.minPeople) {
    const pct = Math.min(Math.max(Number(discount.percentage) || 0, 0), 100);
    total -= (total * pct) / 100;
  }
  return Math.round(total * 100) / 100;
}

//create new booking
export const createBooking = async (req, res) => {
  try {
    const {
      tourId,
      userEmail,
      fullName,
      phone,
      bookAt,
      specialRequirements
    } = req.body;
    const guestSize = Number(req.body.guestSize);

    // Validate required fields
    if (!tourId || !userEmail || !fullName || !phone || !bookAt) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    if (!mongoose.isValidObjectId(tourId)) {
      return res.status(400).json({ success: false, message: 'Invalid tour id' });
    }
    // Whole numbers only, at least 1: stops "-1 guests" and "0.5 guests"
    if (!Number.isInteger(guestSize) || guestSize < 1 || guestSize > MAX_GUESTS) {
      return res.status(400).json({
        success: false,
        message: `Number of guests must be between 1 and ${MAX_GUESTS}`
      });
    }
    const date = new Date(bookAt);
    if (Number.isNaN(date.getTime()) || date < new Date()) {
      return res.status(400).json({ success: false, message: 'Please choose a future date' });
    }

    const tour = await Tour.findById(tourId).select('name title pricing').lean();
    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }
    const totalAmount = priceFor(tour, guestSize);
    if (totalAmount === null) {
      return res.status(400).json({ success: false, message: 'This tour has no price yet' });
    }

    const newBooking = new Booking({
      // Owner comes from the token. Without it the booking could never be found
      // again, because history and lookups filter on userId.
      userId: req.user._id.toString(),
      tourId,
      tourName: tour.title || tour.name,
      userEmail,
      fullName,
      phone,
      guestSize,
      bookAt: date,
      totalAmount,
      specialRequirements,
      status: 'PENDING'
    });

    const savedBooking = await newBooking.save();

    res.status(200).json({
      success: true,
      message: "Your tour is booked",
      data: savedBooking,
    });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({
      success: false,
      message: "Failed to create booking"
    });
  }
};


//get signal booking
export const getBooking = async (req, res) => {
    try {
      const bookings = await bookingService.getBookingHistory(req.user._id);
      const booking = bookings.find(b => b._id.toString() === req.params.id);
      
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }
  
      res.status(200).json({
        success: true,
        message: "successful",
        data: booking
      });
    } catch (err) {
      res.status(404).json({
        success: false,
        message: err.message
      });
    }
  };



//get all booking
export const getAllBooking = async (req, res) => {
    try {
      const bookings = await bookingService.getBookingHistory(
        req.user._id,
        req.query.filter
      );
  
      res.status(200).json({
        success: true,
        message: "successful",
        data: bookings
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        message: err.message
      });
    }
  };
  
  // Update booking status. Clients may only cancel their own booking;
  // confirmation is done by the payment controller once a payment is recorded.
  export const updateBookingStatus = async (req, res) => {
    try {
      if (req.body.status !== 'CANCELLED') {
        return res.status(400).json({
          success: false,
          message: "Only cancelling a booking is allowed here"
        });
      }

      const booking = await Booking.findOne({
        _id: req.params.id,
        userId: req.user._id.toString()
      });

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }

      if (booking.status === 'CANCELLED') {
        return res.status(400).json({
          success: false,
          message: "Booking is already cancelled"
        });
      }

      booking.status = 'CANCELLED';
      await booking.save();

      res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: booking
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Failed to update booking"
      });
    }
  };

  // Cancel booking (with tour-availability handling; see bookingServices)
  export const cancelBooking = async (req, res) => {
    try {
      const booking = await bookingService.cancelBooking(req.params.id, req.user._id);
      res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: booking
      });
    } catch (err) {
      res.status(err.statusCode || 500).json({
        success: false,
        message: err.message
      });
    }
  };




// export const createBooking = async (req, res) => {
//   const { fullName, phone, bookingDate, guestCount, totalAmount } = req.body;
//   const newBooking = new Booking({ fullName, phone, bookingDate, guestCount, totalAmount });

//   try {
//     await newBooking.save();
//     res.status(201).json({ message: 'Booking successful!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Booking failed!', error });
//   }
// };
