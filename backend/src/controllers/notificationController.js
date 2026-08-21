const { all, get, run } = require('../config/db');

// 1. Get user notifications
const getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;

        const notifications = await all(
            `SELECT * FROM notifications 
             WHERE user_id = ? 
             ORDER BY created_at DESC 
             LIMIT 30`,
            [userId]
        );

        const unreadCountRow = await get(
            'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0',
            [userId]
        );

        return res.status(200).json({
            success: true,
            notifications,
            unreadCount: unreadCountRow ? unreadCountRow.count : 0
        });
    } catch (error) {
        console.error('getNotifications error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
    }
};

// 2. Mark single notification as read
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        await run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, userId]);

        return res.status(200).json({ success: true, message: 'Notification marked as read.' });
    } catch (error) {
        console.error('markAsRead error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update notification.' });
    }
};

// 3. Mark all notifications as read
const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        await run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId]);

        return res.status(200).json({ success: true, message: 'All notifications marked as read.' });
    } catch (error) {
        console.error('markAllAsRead error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update notifications.' });
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead
};
