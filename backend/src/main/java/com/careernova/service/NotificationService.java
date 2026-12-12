package com.careernova.service;

import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.notification.NotificationDto;
import com.careernova.entity.Notification;
import com.careernova.entity.NotificationType;
import com.careernova.entity.User;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.NotificationRepository;
import com.careernova.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public void createNotification(User user, String title, String message, NotificationType type) {
        notificationRepository.save(Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .read(false)
                .build());
    }

    @Transactional(readOnly = true)
    public PagedResponse<NotificationDto> getCandidateNotifications(Pageable pageable) {
        Long userId = SecurityUtils.requireCurrentUserId();
        Page<NotificationDto> page = notificationRepository.findByUserId(userId, pageable)
                .map(this::toDto);
        return PagedResponse.from(page);
    }

    @Transactional
    public NotificationDto markAsRead(Long notificationId) {
        Long userId = SecurityUtils.requireCurrentUserId();
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        notification.setRead(true);
        return toDto(notificationRepository.save(notification));
    }

    @Transactional
    public int markAllAsRead() {
        Long userId = SecurityUtils.requireCurrentUserId();
        List<Notification> unread = notificationRepository.findByUserIdAndReadFalse(userId);
        unread.forEach(item -> item.setRead(true));
        notificationRepository.saveAll(unread);
        return unread.size();
    }

    private NotificationDto toDto(Notification entity) {
        return new NotificationDto(
                entity.getId(),
                entity.getTitle(),
                entity.getMessage(),
                entity.getType().name(),
                entity.isRead(),
                entity.getCreatedAt()
        );
    }
}
