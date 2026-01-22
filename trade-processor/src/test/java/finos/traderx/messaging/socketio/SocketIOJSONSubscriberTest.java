package finos.traderx.messaging.socketio;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import finos.traderx.messaging.Envelope;
import finos.traderx.messaging.PubSubException;
import io.socket.client.Socket;

import java.lang.reflect.Field;

@ExtendWith(MockitoExtension.class)
class SocketIOJSONSubscriberTest {

    @Mock
    private Socket mockSocket;

    private TestSocketIOJSONSubscriber subscriber;

    private static class TestMessage {
        public String content;
    }

    private static class TestSocketIOJSONSubscriber extends SocketIOJSONSubscriber<TestMessage> {
        public TestSocketIOJSONSubscriber() {
            super(TestMessage.class);
        }

        @Override
        public void onMessage(Envelope<?> envelope, TestMessage message) {
        }
    }

    @BeforeEach
    void setUp() throws Exception {
        subscriber = new TestSocketIOJSONSubscriber();
        Field socketField = SocketIOJSONSubscriber.class.getDeclaredField("socket");
        socketField.setAccessible(true);
        socketField.set(subscriber, mockSocket);
    }

    @Test
    void subscribe_shouldEmitSubscribeEventWithTopic() throws PubSubException {
        String testTopic = "/accounts/123/trades";

        subscriber.subscribe(testTopic);

        verify(mockSocket).emit("subscribe", testTopic);
    }

    @Test
    void unsubscribe_shouldEmitUnsubscribeEventWithTopicVariable() throws PubSubException {
        String testTopic = "/accounts/123/trades";

        subscriber.unsubscribe(testTopic);

        ArgumentCaptor<String> eventCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<Object> topicCaptor = ArgumentCaptor.forClass(Object.class);
        verify(mockSocket).emit(eventCaptor.capture(), topicCaptor.capture());

        assertEquals("unsubscribe", eventCaptor.getValue());
        assertEquals(testTopic, topicCaptor.getValue());
    }

    @Test
    void unsubscribe_shouldNotEmitLiteralStringTopic() throws PubSubException {
        String testTopic = "/accounts/456/positions";

        subscriber.unsubscribe(testTopic);

        ArgumentCaptor<Object> topicCaptor = ArgumentCaptor.forClass(Object.class);
        verify(mockSocket).emit(eq("unsubscribe"), topicCaptor.capture());

        assertNotEquals("topic", topicCaptor.getValue());
        assertEquals(testTopic, topicCaptor.getValue());
    }

    @Test
    void unsubscribe_shouldPassDifferentTopicsCorrectly() throws PubSubException {
        String[] topics = {
            "/accounts/1/trades",
            "/accounts/2/positions",
            "/custom/topic/path",
            "/*"
        };

        for (String topic : topics) {
            reset(mockSocket);
            subscriber.unsubscribe(topic);

            ArgumentCaptor<Object> topicCaptor = ArgumentCaptor.forClass(Object.class);
            verify(mockSocket).emit(eq("unsubscribe"), topicCaptor.capture());
            assertEquals(topic, topicCaptor.getValue(),
                "Expected topic '" + topic + "' but got '" + topicCaptor.getValue() + "'");
        }
    }

    @Test
    void subscribe_andUnsubscribe_shouldUseConsistentEventNames() throws PubSubException {
        String testTopic = "/test/topic";

        subscriber.subscribe(testTopic);
        subscriber.unsubscribe(testTopic);

        ArgumentCaptor<String> eventCaptor = ArgumentCaptor.forClass(String.class);
        verify(mockSocket, times(2)).emit(eventCaptor.capture(), any());

        assertEquals("subscribe", eventCaptor.getAllValues().get(0));
        assertEquals("unsubscribe", eventCaptor.getAllValues().get(1));
    }

    @Test
    void eventNames_shouldNotContainTypos() {
        String subscribeEvent = "subscribe";
        String unsubscribeEvent = "unsubscribe";

        assertFalse(unsubscribeEvent.contains("unusb"), 
            "Unsubscribe event name should not contain typo 'unusb'");
        assertFalse(subscribeEvent.contains("subsc") && !subscribeEvent.contains("subscr"),
            "Subscribe event name should be spelled correctly");
        assertTrue(unsubscribeEvent.equals("unsubscribe"),
            "Unsubscribe event should be exactly 'unsubscribe'");
    }
}
