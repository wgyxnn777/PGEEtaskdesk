"""Copy to planning_adapter.py and implement your own trusted integration.

The input may be any JSON value or a UTF-8 text string. Return a text string
or any JSON-serializable value. No provider, prompt, field names, or plan
schema is required. This sample does not make network requests.

Keep credentials in your own environment or ignored configuration. Configure
your own network timeout and response handling. Return only what you intend
the local UI to display. Never put credentials in a returned result.
"""


def generate(payload):
    # Connect to your service or model here, using its own API format.
    # For a local smoke test, replace the next line with: return payload
    raise NotImplementedError('Implement your own adapter before enabling it.')
