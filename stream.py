try:
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=user_input,
    )
    gemini_reply = response.text.strip()
except Exception as e:
    gemini_reply = f"⚠️ Error: {e}"

# Add Gemini reply to history
st.session_state.chat_history.append(f"Gemini: {gemini_reply}")
