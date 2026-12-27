import { Record } from '../models/index.js';

export const getDashboardSummary = async (user) => {
  // Rule: Dashboard shows only APPROVED records
  // Makers see only their created records, checkers see only their approved records
  const matchQuery = { status: 'APPROVED' };
  
  if (user.role === 'maker') {
    matchQuery.createdBy = user._id;
  } else if (user.role === 'checker') {
    matchQuery.reviewedBy = user._id;
  }
  
  const pipeline = [
    { $match: matchQuery },
    {
      $group: {
        _id: null,
        totalEmissions: { $sum: '$emissionsTco2e' },
        totalRecords: { $sum: 1 },
        byScope: {
          $push: {
            scope: '$scope',
            emissions: '$emissionsTco2e'
          }
        },
        bySite: {
          $push: {
            site: '$site',
            emissions: '$emissionsTco2e'
          }
        },
        byMonth: {
          $push: {
            month: '$month',
            emissions: '$emissionsTco2e'
          }
        }
      }
    }
  ];
  
  const result = await Record.aggregate(pipeline);
  
  if (result.length === 0) {
    return {
      totalEmissions: 0,
      totalRecords: 0,
      byScope: { 1: 0, 2: 0, 3: 0 },
      bySite: {},
      byMonth: {}
    };
  }
  
  const data = result[0];
  
  // Process arrays into grouped objects in JavaScript
  // This is simpler and more maintainable than complex aggregation
  const byScope = { 1: 0, 2: 0, 3: 0 };
  data.byScope.forEach(item => {
    byScope[item.scope] = (byScope[item.scope] || 0) + item.emissions;
  });
  
  const bySite = {};
  data.bySite.forEach(item => {
    bySite[item.site] = (bySite[item.site] || 0) + item.emissions;
  });
  
  const byMonth = {};
  data.byMonth.forEach(item => {
    byMonth[item.month] = (byMonth[item.month] || 0) + item.emissions;
  });
  
  return {
    totalEmissions: data.totalEmissions,
    totalRecords: data.totalRecords,
    byScope,
    bySite,
    byMonth
  };
};
