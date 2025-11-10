import pandas as pd
from transformers import AutoTokenizer, AutoModelForSequenceClassification, TrainingArguments, Trainer
from sklearn.model_selection import train_test_split
from datasets import Dataset

# Function to load and preprocess data
def load_and_preprocess_data(fake_file, true_file):
    try:
        # Load the fake and true news datasets
        fake_df = pd.read_csv(fake_file)
        true_df = pd.read_csv(true_file)

        # Add a 'label' column to each DataFrame (0 for fake, 1 for real)
        fake_df['label'] = 0
        true_df['label'] = 1

        # Combine the datasets and shuffle them
        df = pd.concat([fake_df, true_df]).sample(frac=1).reset_index(drop=True)

        # Drop any rows with missing values
        df.dropna(inplace=True)

        # Check for empty DataFrame after preprocessing
        if df.empty:
            raise ValueError("The combined DataFrame is empty after dropping NaN values. Please check your source files.")
            
        return df

    except FileNotFoundError as e:
        print(f"Error: {e}. Please ensure both '{fake_file}' and '{true_file}' are in the same directory as your script.")
        exit()
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        exit()

# Main training script
if __name__ == "__main__":
    # Load and combine the datasets
    combined_df = load_and_preprocess_data('fake_news.csv', 'True.csv')

    print("Combined DataFrame shape:", combined_df.shape)
    print("Combined DataFrame columns:", combined_df.columns.tolist())
    print("Label distribution:\n", combined_df['label'].value_counts())

    # Split data into training, validation, and test sets
    train_val_df, test_df = train_test_split(combined_df, test_size=0.1, random_state=42, stratify=combined_df['label'])
    train_df, val_df = train_test_split(train_val_df, test_size=0.1, random_state=42, stratify=train_val_df['label'])

    # Convert pandas DataFrames to Hugging Face Dataset objects
    train_dataset = Dataset.from_pandas(train_df)
    val_dataset = Dataset.from_pandas(val_df)
    test_dataset = Dataset.from_pandas(test_df)

    # Load the tokenizer
    model_name = "Pulk17/Fake-News-Detection"
    tokenizer = AutoTokenizer.from_pretrained(model_name)

    # Tokenize the datasets
    def tokenize_function(examples):
        # Using the 'text' column for tokenization as it contains the article content
        return tokenizer(examples['text'], padding="max_length", truncation=True)

    print("Tokenizing datasets...")
    tokenized_train_dataset = train_dataset.map(tokenize_function, batched=True)
    tokenized_val_dataset = val_dataset.map(tokenize_function, batched=True)
    tokenized_test_dataset = test_dataset.map(tokenize_function, batched=True)

    # Load the model
    print("Loading pre-trained model...")
    model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)

    # Set up training arguments
    training_args = TrainingArguments(
        output_dir="./results",
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        num_train_epochs=3,
        logging_steps=500,
        save_steps=500,              # instead of save_strategy
        eval_steps=500,              # instead of evaluation_strategy
        do_eval=True,                # explicitly enable evaluation
    )




    # Initialize the Trainer
    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=tokenized_train_dataset,
        eval_dataset=tokenized_val_dataset,
        tokenizer=tokenizer,
    )

    # Train the model
    print("Starting model training...")
    trainer.train()

    # Evaluate the model on the test set
    print("Evaluating on the test set...")
    test_results = trainer.evaluate(tokenized_test_dataset)
    print("Test Set Results:", test_results)