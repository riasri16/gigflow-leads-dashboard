import { Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { Parser } from 'json2csv';
import Lead from '../models/Lead';
import { AuthRequest, LeadStatus, LeadSource } from '../types';
import { createError } from '../middleware/errorHandler';

export const leadValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Invalid email'),
  body('status').optional().isIn(['New', 'Contacted', 'Qualified', 'Lost']).withMessage('Invalid status'),
  body('source').isIn(['Website', 'Instagram', 'Referral']).withMessage('Invalid source'),
];

export const getLeads = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;

    const status = req.query.status as LeadStatus | undefined;
    const source = req.query.source as LeadSource | undefined;
    const search = req.query.search as string | undefined;
    const sort = req.query.sort === 'oldest' ? 1 : -1;

    const filter: Record<string, unknown> = {};

    if (status && ['New', 'Contacted', 'Qualified', 'Lost'].includes(status)) {
      filter.status = status;
    }
    if (source && ['Website', 'Instagram', 'Referral'].includes(source)) {
      filter.source = source;
    }
    if (search && search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [leads, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: sort }).skip(skip).limit(limit).populate('createdBy', 'name email'),
      Lead.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: leads,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getLeadById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id).populate('createdBy', 'name email');
    if (!lead) return next(createError('Lead not found', 404));
    res.json({ success: true, data: lead });
  } catch (err) {
    next(err);
  }
};

export const createLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const err = createError('Validation failed', 400);
      err.errors = errors.array().map((e) => e.msg);
      return next(err);
    }

    const { name, email, status, source } = req.body as {
      name: string;
      email: string;
      status?: LeadStatus;
      source: LeadSource;
    };

    const lead = await Lead.create({
      name,
      email,
      status: status || 'New',
      source,
      createdBy: req.user!.id,
    });

    res.status(201).json({ success: true, data: lead, message: 'Lead created successfully' });
  } catch (err) {
    next(err);
  }
};

export const updateLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const err = createError('Validation failed', 400);
      err.errors = errors.array().map((e) => e.msg);
      return next(err);
    }

    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(createError('Lead not found', 404));

    if (req.user!.role === 'sales' && lead.createdBy.toString() !== req.user!.id) {
      return next(createError('You can only edit your own leads', 403));
    }

    const updated = await Lead.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: updated, message: 'Lead updated successfully' });
  } catch (err) {
    next(err);
  }
};

export const deleteLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(createError('Lead not found', 404));

    if (req.user!.role === 'sales' && lead.createdBy.toString() !== req.user!.id) {
      return next(createError('You can only delete your own leads', 403));
    }

    await Lead.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Lead deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const exportLeadsCSV = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const leads = await Lead.find({}).populate('createdBy', 'name email').lean();

    const fields = [
      { label: 'Name', value: 'name' },
      { label: 'Email', value: 'email' },
      { label: 'Status', value: 'status' },
      { label: 'Source', value: 'source' },
      { label: 'Created At', value: 'createdAt' },
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(leads);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads.csv');
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
};
