export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized: User not authenticated' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden: This action requires one of roles: [${allowedRoles.join(', ')}]` });
    }

    // Additional check for vendor approval status
    if (req.user.role === 'VENDOR') {
      const vendorProfile = req.user.vendorProfile;
      if (!vendorProfile) {
        return res.status(403).json({ error: 'Vendor profile not found. Please complete registration.' });
      }
      if (vendorProfile.status !== 'APPROVED') {
        return res.status(403).json({ error: `Your vendor account status is: ${vendorProfile.status}. Waiting for Admin approval.` });
      }
    }

    next();
  };
};
