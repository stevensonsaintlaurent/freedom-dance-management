import {
  getEventSessionsService,
  createEventSessionService,
  updateEventSessionService,
} from "../services/eventSessionService.js";

// ==========================================
// GET EVENT SESSIONS
// ==========================================

export const getEventSessions = async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");

    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const result = await getEventSessionsService(req.params.id);

    return res.status(200).json({
      success: true,

      event: result.event,

      sessions: result.sessions,

      summary: result.summary,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CREATE EVENT SESSION
// ==========================================

export const createEventSession = async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");

    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const result = await createEventSessionService(
      req.params.id,
      req.body,
      req.user.id,
    );

    return res.status(201).json({
      success: true,

      message: "Event session created successfully.",

      session: result.session,

      eventUpdatedAt: result.eventUpdatedAt,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE EVENT SESSION
// ==========================================

export const updateEventSession = async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");

    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const result = await updateEventSessionService(
      req.params.id,
      req.params.sessionId,
      req.body,
      req.user.id,
    );

    return res.status(200).json({
      success: true,

      message: "Event session updated successfully.",

      session: result.session,

      eventUpdatedAt: result.eventUpdatedAt,
    });
  } catch (error) {
    next(error);
  }
};
