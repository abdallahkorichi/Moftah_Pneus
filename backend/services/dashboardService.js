'use strict';
const Registration = require('../models/Registration');
const RegistrationPeriod = require('../models/RegistrationPeriod');
const Tyre = require('../models/Tyre');

/**
 * Computes dashboard statistics from actual database records.
 * Per PRD §5.2:
 * - Registrations in current period
 * - Available tyre models
 * - Current period status
 * - Period open date
 * - Recent registrations
 */
async function getDashboardStats() {
  const [activePeriod, availableTyresCount, totalTyresCount] = await Promise.all([
    RegistrationPeriod.findOne({ status: 'active' }).populate('openedBy', 'fullName email'),
    Tyre.countDocuments({ isAvailable: true, quantity: { $gt: 0 } }),
    Tyre.countDocuments(),
  ]);

  let currentPeriodRegistrationsCount = 0;
  if (activePeriod) {
    currentPeriodRegistrationsCount = await Registration.countDocuments({ period: activePeriod._id });
  }

  const [totalRegistrationsCount, recentRegistrations] = await Promise.all([
    Registration.countDocuments(),
    Registration.find()
      .sort({ registeredAt: -1 })
      .limit(5)
      .populate('tyre', 'brand model dimensions')
      .populate('period', 'name status'),
  ]);

  return {
    period: {
      status: activePeriod ? 'active' : 'closed',
      activePeriod: activePeriod
        ? {
            _id: activePeriod._id,
            name: activePeriod.name,
            openedAt: activePeriod.openedAt,
            openedBy: activePeriod.openedBy,
          }
        : null,
    },
    counts: {
      currentPeriodRegistrations: currentPeriodRegistrationsCount,
      totalRegistrations: totalRegistrationsCount,
      availableTyres: availableTyresCount,
      totalTyres: totalTyresCount,
    },
    recentRegistrations,
  };
}

module.exports = { getDashboardStats };
