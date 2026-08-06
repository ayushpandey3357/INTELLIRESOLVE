"""
Complaint Classification Model Training Script
Trains a DistilBERT model on complaint classification task.
"""
import os
import logging
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
    TrainingArguments,
    Trainer,
    EarlyStoppingCallback,
)
from datasets import Dataset, DatasetDict
import torch
from torch.utils.data import DataLoader
import mlflow
import mlflow.pytorch
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report, confusion_matrix
import optuna
from transformers.integrations import MLflowCallback
from datetime import datetime
import joblib
import yaml
from pathlib import Path

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('training.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class ComplaintTrainer:
    """Handles training and evaluation of complaint classification models."""

    def __init__(self,
                 model_name: str = "distilbert-base-uncased",
                 dataset_path: str = "./data/complaint_dataset.csv",
                 output_dir: str = "./models",
                 num_labels: int = 10):
        self.model_name = model_name
        self.dataset_path = dataset_path
        self.output_dir = output_dir
        self.num_labels = num_labels
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.label_encoder = LabelEncoder()
        self.model = None

        os.makedirs(output_dir, exist_ok=True)

        # Setup MLflow
        mlflow.set_tracking_uri(os.getenv("MLFLOW_TRACKING_URI", "file:///app/mlruns"))
        mlflow.set_experiment("complaint_classification")

    def prepare_data(self):
        """Load and preprocess training data."""
        logger.info(f"Loading dataset from {self.dataset_path}")
        df = pd.read_csv(self.dataset_path)

        # Encode labels
        df['label_encoded'] = self.label_encoder.fit_transform(df['label'])

        # Split data
        train_df, val_df = train_test_split(
            df, test_size=0.2, random_state=42, stratify=df['label_encoded']
        )

        train_texts = train_df['text'].tolist()
        train_labels = train_df['label_encoded'].tolist()
        val_texts = val_df['text'].tolist()
        val_labels = val_df['label_encoded'].tolist()

        # Tokenize
        train_encodings = self.tokenizer(
            train_texts, truncation=True, padding=True, max_length=512
        )
        val_encodings = self.tokenizer(
            val_texts, truncation=True, padding=True, max_length=512
        )

        # Create datasets
        train_dataset = Dataset.from_dict({
            'input_ids': train_encodings['input_ids'],
            'attention_mask': train_encodings['attention_mask'],
            'labels': train_labels
        })

        val_dataset = Dataset.from_dict({
            'input_ids': val_encodings['input_ids'],
            'attention_mask': val_encodings['attention_mask'],
            'labels': val_labels
        })

        return DatasetDict({
            'train': train_dataset,
            'validation': val_dataset
        }), train_df, val_df

    def create_model(self):
        """Initialize the classification model."""
        logger.info(f"Loading model: {self.model_name}")
        self.model = AutoModelForSequenceClassification.from_pretrained(
            self.model_name,
            num_labels=self.num_labels
        )
        self.model.to(self.device)
        return self.model

    def compute_metrics(self, eval_pred):
        """Compute evaluation metrics."""
        logits, labels = eval_pred
        predictions = np.argmax(logits, axis=-1)
        precision, recall, f1, _ = precision_recall_fscore_support(
            labels, predictions, average='weighted'
        )
        acc = accuracy_score(labels, predictions)
        return {
            'accuracy': acc,
            'f1': f1,
            'precision': precision,
            'recall': recall
        }

    def train(self, dataset_dict, train_df, val_df,
              epochs=3, batch_size=16, learning_rate=2e-5):
        """Train the model with the given parameters."""
        logger.info(f"Starting training with epochs={epochs}, batch_size={batch_size}, lr={learning_rate}")

        self.create_model()

        training_args = TrainingArguments(
            output_dir=self.output_dir,
            num_train_epochs=epochs,
            per_device_train_batch_size=batch_size,
            per_device_eval_batch_size=batch_size,
            learning_rate=learning_rate,
            weight_decay=0.01,
            logging_dir=f"{self.output_dir}/logs",
            logging_steps=50,
            evaluation_strategy="epoch",
            save_strategy="epoch",
            load_best_model_at_end=True,
            metric_for_best_model="f1",
            report_to="mlflow",
            run_name=f"run_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        )

        trainer = Trainer(
            model=self.model,
            args=training_args,
            train_dataset=dataset_dict['train'],
            eval_dataset=dataset_dict['validation'],
            tokenizer=self.tokenizer,
            compute_metrics=self.compute_metrics,
            callbacks=[EarlyStoppingCallback, MLflowCallback]
        )

        with mlflow.start_run():
            mlflow.log_params({
                "model_name": self.model_name,
                "epochs": epochs,
                "batch_size": batch_size,
                "learning_rate": learning_rate,
                "num_labels": self.num_labels
            })

            trainer.train()

            # Log model
            mlflow.pytorch.log_model(self.model, "model")

            # Log metrics
            eval_results = trainer.evaluate()
            mlflow.log_metrics(eval_results)

        # Save best model
        self.model.save_pretrained(self.output_dir)
        self.tokenizer.save_pretrained(self.output_dir)

        # Save label encoder
        joblib.dump(self.label_encoder, f"{self.output_dir}/label_encoder.joblib")

        logger.info(f"Model saved to {self.output_dir}")
        return trainer, eval_results

    def evaluate(self, dataset_dict):
        """Comprehensive evaluation."""
        logger.info("Running comprehensive evaluation...")

        self.create_model()
        self.model.load_pretrained(self.output_dir)

        trainer = Trainer(
            model=self.model,
            eval_dataset=dataset_dict['validation'],
            compute_metrics=self.compute_metrics
        )

        results = trainer.evaluate()
        logger.info(f"Evaluation Results: {results}")

        # Generate classification report
        predictions, labels, metrics = trainer.predict(dataset_dict['validation'])
        preds = np.argmax(predictions.predictions, axis=-1)

        report = classification_report(labels, preds)
        logger.info(f"Classification Report:\n{report}")

        # Confusion matrix
        cm = confusion_matrix(labels, preds)
        logger.info(f"Confusion Matrix:\n{cm}")

        return {
            "accuracy": results["eval_accuracy"],
            "f1": results["eval_f1"],
            "precision": results["eval_precision"],
            "recall": results["eval_recall"],
            "classification_report": report,
            "confusion_matrix": cm.tolist()
        }

def objective(trial):
    """Optuna objective function for hyperparameter tuning."""
    trainer = ComplaintTrainer()

    # Sample hyperparameters
    learning_rate = trial.suggest_float("learning_rate", 1e-5, 5e-5, log=True)
    batch_size = trial.suggest_int("batch_size", 8, 32, step=8)
    epochs = trial.suggest_int("epochs", 2, 5)

    # Prepare data only once
    if not hasattr(objective, 'dataset'):
        dataset_dict, train_df, val_df = trainer.prepare_data()
        objective.dataset = dataset_dict
        objective.train_df = train_df
        objective.val_df = val_df
        objective.trainer_instance = trainer

    try:
        _, eval_results = objective.trainer_instance.train(
            objective.dataset,
            objective.train_df,
            objective.val_df,
            epochs=epochs,
            batch_size=batch_size,
            learning_rate=learning_rate
        )
        trial.set_user_attr("params", {
            "learning_rate": learning_rate,
            "batch_size": batch_size,
            "epochs": epochs
        })
        return eval_results["eval_f1"]
    except Exception as e:
        logger.error(f"Trial failed: {e}")
        return 0.0


def run_hyperparameter_optimization(n_trials=20):
    """Run Optuna hyperparameter optimization."""
    logger.info(f"Starting hyperparameter optimization with {n_trials} trials")

    study = optuna.create_study(direction="maximize")
    study.optimize(objective, n_trials=n_trials)

    logger.info(f"Best trial: {study.best_trial.params}")
    logger.info(f"Best value: {study.best_value}")

    return study.best_trial.params


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Train Complaint Classification Model")
    parser.add_argument("--epochs", type=int, default=3, help="Number of training epochs")
    parser.add_argument("--batch-size", type=int, default=16, help="Batch size")
    parser.add_argument("--learning-rate", type=float, default=2e-5, help="Learning rate")
    parser.add_argument("--model-name", type=str, default="distilbert-base-uncased", help="Base model name")
    parser.add_argument("--dataset-path", type=str, default="./data/complaint_dataset.csv", help="Path to dataset")
    parser.add_argument("--output-dir", type=str, default="./models", help="Output directory")
    parser.add_argument("--optimize", action="store_true", help="Run hyperparameter optimization")
    parser.add_argument("--n-trials", type=int, default=20, help="Number of optimization trials")
    parser.add_argument("--evaluate-only", action="store_true", help="Only evaluate existing model")

    args = parser.parse_args()

    if args.optimize:
        best_params = run_hyperparameter_optimization(args.n_trials)
    else:
        trainer = ComplaintTrainer(
            model_name=args.model_name,
            dataset_path=args.dataset_path,
            output_dir=args.output_dir
        )

        dataset_dict, train_df, val_df = trainer.prepare_data()

        if args.evaluate_only:
            results = trainer.evaluate(dataset_dict)
            print(results)
        else:
            trainer, eval_results = trainer.train(
                dataset_dict, train_df, val_df,
                epochs=args.epochs,
                batch_size=args.batch_size,
                learning_rate=args.learning_rate
            )
            print("\nTraining completed!")
            print(f"Evaluation results: {eval_results}")